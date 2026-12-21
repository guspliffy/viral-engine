# Video playbook

**How to use**
1. A thread reads the clip's `HANDOFF.md` and its run card (`docs/rules/cards/README.md`: 4 threads a video, one card each), nothing else at the start; the card names the sections of this file a step needs (grep -n, then that range). Whole reads over 12 KB are refused (`cost.md` "Write first, read slices, small images").
2. Section 0 holds for every thread; read it and your phase's section where your card names them.
3. The detailed rule files stay as reference: open one only at the section a line names, when a step needs the detail.
4. Brackets: source; status (IN FORCE, or ON TRIAL since <date>: what judges it). "(memory only)" = Jonny decided it, no repo file has it.
5. When two lines disagree, Jonny's latest decision wins; open cases are listed at the end.

Sources: W workflow.md (3D-only sections now in workflow-3d.md) · C cost.md (a quoted section title older than 4 Dec 16:25 lives in cost-history.md) · CARD docs/rules/cards/ · S story.md (S1-S6 its sections) · DB design-brief.md · DG design-guide.md · O output.md · P posting.md · CL clip-lessons.md · I images.md · WC writing-clips.md · CG characters-grips.md · M movement.md · CK character-kit.md (all `docs/rules/`) · SR `docs/series/README.md` · SPEC, SOL, BRIEF, NOTES, HANDOFF = `docs/templates/` · m: memory file (`feedback-` dropped) · IDX memory index. Draft 2 Dec 2026, main 35e8f81.

## 0. Every video

- Merge only on Jonny's "merge it" with every check on the head green: merge main in, push, wait for the new head's checks [CLAUDE.md; m:merge-only-when-green; IN FORCE]
- One go per video covers the clip PR and its improvement-fix PR [W Gates; IN FORCE since 1 Dec]
- Claude posts nothing; Jonny posts and labels it AI content [CLAUDE.md; P; IN FORCE]
- Zero paid AI: free CPU tools in the repo; Codex/Sol on his ChatGPT plan is allowed; never ask for API keys [CLAUDE.md; m:zero-cost-no-gpu; IN FORCE]
- Deterministic: no Math.random, no clock, hash() seeds only [CLAUDE.md; DB; IN FORCE]
- A check FAIL blocks the render (`--force` needs a written reason); max 3 check-fix rounds, then stop and report [CLAUDE.md; IN FORCE]
- Look lock before build: Sol paints only the main scary character + 3-5 strongest images and writes a build prompt for each; builders code from them (no Sol plates per shot, no tracing); Jonny OKs once in the story thread (T1) before any design code and gives T1's Sol go (T2 and T3 ask for their own); a new look rule during a build goes to the next video unless Jonny asks, with $ and hours on the card [C "Lock the look"; CARD story-look; ON TRIAL since 3 Dec]
- Every Sol image prompt carries our own style-ref sheet (8 frames of approved videos: `style-ref-lechuza-nm.png` folklore, `style-ref-hk.png` crime, in the video's project-files design folder); without it Sol paints realistic (Erlking round 2 thrown away, round 3 with the sheet hit the look) [m:legend-erlking-build-log; IN FORCE since 3 Dec]
- 4 threads a video: T1 story + look lock, T2 design, T3 board + draft by part, T4 delivery + covers + loop; one extra split each after T2's Fable check and at a T3 part end, past ~170k with nothing running; each thread that runs Sol asks for its own Sol go (Remote Control starts only from Jonny's message in that thread); the hand-off is `HANDOFF.md` (overwritten, max 8 KB); Jonny's OK is recorded there and the next thread asked for in the same turn; full board and final renders on the GitHub board-render farm [CARD README; C "Threads and hand-offs"; ON TRIAL since 4 Dec 16:25: cost.md "Judge on the next video"]
- Sol results reach the cloud by device_stage_files from a thread that did not start the Remote Control session; Jonny drags nothing [C "Lock the look" rule 4; ON TRIAL since 3 Dec]
- Look freeze: design once before the board; after the rough draft no restyle, redesign or redraw, only fixes of real breakage; new look ideas wait for the next video [C "The four rules" 2; ON TRIAL since 2 Dec: no redesign after the draft on the next new video]
- Length 90-120 s at posted speed, only if every beat is interesting; never padding, long holds or filler lines [m:length-90-120s-2026-12-01; only an aside in C; IN FORCE since 1 Dec]
- A retention drop is a story problem; never propose "shorter" as the fix [S1; m:story-not-length; IN FORCE]
- True crime: never a case involving child abuse, not even as an option; a child's death in a murder case is allowed, no gore; folklore child-punishers are fine [m:no-child-abuse-cases-2026-12-01 (memory only); IN FORCE since 1 Dec]
- True crime case cards: mostly cases from the Weird Crimes podcast list (de.wikipedia.org/wiki/Weird_Crimes, not yet done), plus weird crimes we find ourselves; 3-4 options, one starred [m:crime-cases-weird-crimes-2026-12-04 (memory only); IN FORCE since 4 Dec]
- Crime videos make clear early when the criminal killed [IDX line (memory only); IN FORCE since 1 Dec]
- Show the threat's presence, never the violence; cartoon impacts only [O Publishing; m:true-crime-tension; IN FORCE]
- Clean, never glitchy; preflight-clean is not glitch-free [S5; IN FORCE]
- Jonny judges finished videos on a phone; text goes to him only for outlines and option picks [S intro; W loop; IN FORCE]
- Every choice step (topic, hook, anchor, ending, cover) shows 3-4 options, one starred [m:show-all-options-2026-11-19; IN FORCE]
- Claude can't hear: Jonny judges sound at the `qa/risky.mjs` times; pictures are judged from sheets and strips, never a video fed to a model [CLAUDE.md; IN FORCE]
- Agent text in English; talk to Jonny in his language; one owner per file across threads [CLAUDE.md; IN FORCE]
- Models: director Opus 5.5 high (as threads run); Fable 5.2 high (agent file) only for people/creature design and its check; Sonnet 5.5 high builders, waves of up to 6 in one message; one Opus builder only by `opus-rule:` (hero, lib-root, failed-twice); never spawn an agent without a model [W Roles; IN FORCE]
- Builders write all the code (board, rigs, sets, sound, fixes) from a filled spec; the director decides and reviews; a builder that would guess asks [C; SPEC; ON TRIAL since 2 Dec: the next new video]
- The director keeps decisions and reads sheets, not code; `NOTES.md` is the log (never read at a start), `HANDOFF.md` the hand-off; builders and helpers write neither, they report [C; CARD README; ON TRIAL since 4 Dec]
- Builders write first and commit their own files (hooks), report LEARNED bullets for the series findings file, run in foreground batches of 3 (hook), never wait over 270 s in the foreground (hook), are not resumed after 5 min idle; phase helpers are `helper`, Fable `creative-director` (1-hour cache), Opus specs and Sonnet codes [C "Write first, read slices, small images"; ON TRIAL since 4 Dec: the next new video]
- No fixed budget; trial mark ~$40 per posted minute with Sol round 1 and Jonny's verdict no worse [C; ON TRIAL since 2 Dec]
- Four videos may run side by side; one heavy job at a time inside a thread and on Jonny's PC; Sol sessions run in parallel [W "Several videos overnight"; m:sol-runs-parallel; IN FORCE]
- Never trade quality for a count or skip a check to improve one [W loop; IN FORCE]
- A workflow change is trialled before adoption; a new standing rule goes into its repo file the same day, replacing an older line [IDX; W "Keeping rules"; IN FORCE]
- Audience data decides formats: retention first (0:03/0:05 hold, finish, watch time), likes second, never one post; Jonny tests formats on purpose, never tell him to stop [P; m:retention-over-likes; IN FORCE]
- Other channels give lessons, never copies; a story another channel did is fine when famous on its own [m:analysis-learn-not-copy; m:siren-done-not-a-blocker (memory only); IN FORCE]
- Documentary and fact-explainer series stay cut (13 % held to the end; 40 %+ needed) [m:documentary-series-cut (memory only); IN FORCE since 19 Nov]

## 1. Topic and story

- **Story locked shot by shot before any build** (Jonny, 2 Dec: "build the story out properly before starting the video creation ... we redo a lot after the first rough draft"): the full shot list with lines, timings and a SHOT-SPEC block per shot goes to Jonny and is OK'd before design or board work starts; after that only fixes, no story rewrites [m:cost-per-video-read; ON TRIAL since 2 Dec: no story rewrite after the rough draft on the next 2 videos]
- **Swipe-risk pass on the locked story** (Jonny, 2 Dec): mark every moment a viewer could get bored and swipe, and fix it before the build: no long still frames (max hold 2.5 s, real motion in every shot), no run of calm beats in a row, no calm beat right after a high that does not build tension for the next one; each calm beat must set up the next scare; the pass is run by a fresh agent that did not write the story, with `docs/templates/SWIPE-REVIEW.md`, before Jonny sees the story [m:cost-per-video-read; m:bored-check-tension-sandwich; IN FORCE since 2 Dec; fresh reviewer ON TRIAL since 3 Dec: Jonny no longer has to ask for weak spots]
- A title line a stranger can picture; a topic our viewers already know, with physical action; else change the idea [S1; IN FORCE]
- Topic check `python3 tools/topic-check.py "<title>"` into the outline; it warns, never decides [S1; ON TRIAL since 19 Nov: 30 posts]
- Data, 2 Dec: winners open on a person at home at night, danger already inside; far, outdoor and object tales stay low [m-file retention-read-2026-12-02 (memory only); DATA]
- Idea pool: everyday moments people feel watched (stairs, foot out of bed, mirrors, walking home) + their legend; friendly today, creepy back then [IDX (memory only); IN FORCE since 1 Dec]
- The outline (hook options, stake, anchor, ending, music mood) goes to Jonny before any build; hooks as 3-4 text options, hook clips only when he asks [W rule 1; m:hook-ideas-before-clips (memory only); IN FORCE]
- Spine: scene + a name + weird rule, then stakes, then the twist hidden and teased 2-3 times, then an ending that pays off the rule [S1; IN FORCE per S1, see end #14]
- The rule is told by the story (a command, warning or consequence, said or shown) by ~6 s; never "one rule"/"there is a rule" [S1; IN FORCE since 26 Nov]
- Court and heaven/hell sketches are "you" situations: nobody names the hero [m:you-situations-no-name (memory only); IN FORCE]
- One cause-and-effect chain "X, so Y, so Z" to the last frame; no "and then", time jump or card; "but"/"therefore" written between beats; every cause on screen first [S1; W "story chain"; IN FORCE]
- Clear images: each beat one action a child could name; every strange thing pays off or goes; say the motive aloud; Q&A exchanges ≤3 lines [S1; S2; IN FORCE]
- Llorona lessons (check table, crime + folklore): never leave the danger for backstory (one line); build around one moment worth sending; the climax pays off the rule and the threat reaches the hero; the fascinating idea early; something hidden early returns in the last shot; the hero acts, no luck; after the turn a live danger sign in every shot, camera never pulls back; cut boring parts, never aim at a runtime [m:llorona-tension-lessons-1-8 (memory only); IN FORCE since 29 Nov]
- Channel read 3 Dec: ending inside the story (no "So tonight", no epilogue; crime facts at ~70-80 %), threat or its sign in every shot to 10 s with name/place/date only as captions over it, danger close to a person, second hook at 10-20 s for crime 100 s+, stay within 120 s for now [story.md section 1 + 2; IN FORCE since 3 Dec]
- Rehook every 15-20 s (foreshadow, false relief that turns, viewer sees first), each device once [m:llorona-lessons; S1 T6; IN FORCE]
- Tension study: question ladder (1 main + 2-3, main paid at 70-90 %, crime says what is unknown); strangeness ≤3, grounded at home by 10 s; the want by 10 s (crime victim by 20 s); 4-6 danger shots far to near, threat only traces [S1 T1-T5; ON TRIAL since 29 Nov: 3 videos, past, see end]
- True crime: tension pass before voices; every line in the first 8 s raises the threat; frame 0 scary and moving; danger shown in more shots [m:true-crime-tension-2026-11-29 (memory only); IN FORCE]
- Calm before the storm: 2-3 felt calm beats (1.5-3 s) right before big hits; cut boring parts, never calm ones [m:calm-before-storm; S4; IN FORCE, length see end #10]
- Bored check: table "spot, why bored, fix"; never two lows in a row, each low between two highs; then a second-by-second swipe review [S1; S4; IN FORCE since 29-30 Nov]
- Optional craft tools, trials with no verdict: a "but" every 10-20 s in 60 s+ videos; one feeling per beat; facts only as causes; 2-3 plants paid back; a second question at ~70 %; a laugh at the low point; a narrator with one attitude; each episode changes its shape and its ending [S1; ON TRIAL since 15/18 Nov]

- Image ladder: 8-10 signature images (hooking or touching), 2-3 in 0-10 s, one before every dip on the tension curve; hope/twist ladder about every 10 s [S2 "Image ladder"; IN FORCE since 3 Dec]

**Opening (first 10 s)**
- No lettering of ours burned in (label, hook statement, title, banner); the text goes in the post pack; spoken subtitles stay [S2; IN FORCE since 25/28 Nov]
- Frame 0: one strong, slightly weird image raising a question, readable by 1 s, subject ≥1/4 of frame height, slow push or one action between two big characters; never a fast-forward, near-black frame, tiny figure in the dark, empty POV or title card [S2; IN FORCE since 28 Nov; size ON TRIAL: ≤45 % gone by 3 s on 2 of 3]
- O1-O4: 60-80 % of the threat shown, one wrong thing; one motion onset at 0.3-0.8 s; camera only pushes in for 2 s; subject centre 35-55 % from top and brightest; an unseen threat sound in second 1; first line 6-9 words naming the picture + one hidden fact [S2; ON TRIAL since 29 Nov: same 3 s read]
- By ~3 s the words name what the picture shows + a command on a power word (Never, Not, Don't); no number in the first line; command before any question [S2; IN FORCE since 28-29 Nov]
- Opening type follows the data: a threat coming for YOU at home tonight, big to ~8 s, commanding something the viewer really does; "In <country>, they call her" is one option; offer both, star one [S2; IN FORCE since 30 Nov]
- The hook works cold: common knowledge, ideally "you"; then straight to the threat's name and what it does to you, nothing between [m:hook-works-cold (memory only); S2; IN FORCE]
- Attention anchor: ≤~10 words, starting ~4 s, said by 6 s, a danger aimed at you, paid off by the last shot (A turn default, B name, C someone broke it, D spoil the end); never backstory, date, fact or CTA at 5-8 s; threat on screen 3-8 s [S2; ON TRIAL since 28 Nov: ≥65 % of 4 s viewers at 8 s on 2 of 3]
- Script check `node tools/svg2d/hookcheck.mjs lines.json --shots SHOTS.md`: PLACE, TIME, BACKSTORY, AWAY before 10 s move later or play over the threat [W "First 10 seconds"; ON TRIAL since 1 Dec: next 2 videos, ≥35 % at 10 s, ≥60 % of 3 s viewers]
- A new framing at least every 2.5 s with real action; no opening line explains the rule, show it working [W; m:opening-max-hold-2s5; IN FORCE]
- Power words in extreme form in the opener and the rule line only [S1; ON TRIAL since 26 Nov]
- The first 3 s read without English (DACH audience); each short part of a long film has its own hook shot [S2; P; IN FORCE]

**Voices and text**
- Narrated series: a narrator line on nearly every scene; never two voices at once; cut list from measured lengths (`node qa/lines.mjs`) [S3; IN FORCE]
- New videos read every voice 15 % faster (tempo x1.15; Reaper, Mash 1.44); never retake a clip in work [S3; IN FORCE since 25 Nov]
- One tone per character; dialogue partners ~4.4-4.8 syllables/s; spoken lines in lower case [O; m:myth-style (memory only); IN FORCE]
- Clean voices: denoised refs (grandma-2-clean, kid-2-clean) + afftdn/gate; black gaps on a spectrogram [m:clean-character-voices (memory only); IN FORCE]
- No voice cut off: cut only in measured silence; `qa/voiceedges.py` passes [S3; CL; IN FORCE since 27 Nov]
- Captions upper third (y ~200-640), never over faces; word by word in the fixed layout of a 2-4 word phrase; times from the FINAL voice files; 74 px Inter 900 [S3; size m:captions-upper-third (memory only); IN FORCE]
- One version only, with subtitles [IDX 28 Nov (memory only); IN FORCE]
- No call to action, no cast names (Tato is the only name said), no title card or freeze, no reaction symbols [S3; IN FORCE]

**Music and sound**
- Music from 0.0, matching the mood, turning at the turn, under the voice (~0.45 with narrator; orchestra up to ~0.8 with 6 dB ducking); real music already in draft 1 [S4; CL; IN FORCE]
- Scary/dramatic = recorded-sounding moving orchestra; never synth, held drone or hum [S4; IN FORCE since 30 Nov]
- Music fits the story's country and the scene's mood; ask Sol (high) for instruments + 2 reference scores [m:music-matches-country-and-mood (memory only); IN FORCE]
- A music cue per shot (build, hold, silence, sting, release); first warm chord on the payoff [S4; IN FORCE]
- Realistic sounds only; machine sounds in short bursts at half level; ambience ~0.06 under a voice [S4; O; m:burner-blasts (memory only); IN FORCE]
- Library first: search `tools/sound/find.mjs` for every sound and music cue, generate only what has no fit (listed in NOTES.md with why), new recipes get plain ids [S4; ON TRIAL since 3 Dec]
- -14 LUFS (-15.5 to -12.5), peak ≤-1 dBTP, lines ≥6 dB over the rest in the phone band; one score per film, levelled once at the join [O; IN FORCE]
- Mute test before a draft goes out [S4; ON TRIAL since 15 Nov]

## 2. Design

- New things (folklore, crime): story lock, then the look lock (section 0), then designs. 3D potato clips: outline OK, then a Codex panel sheet (12-16 numbered 9:16 panels) OK'd, then designs from it [I; START-HERE; C "Lock the look"; IN FORCE]
- Fable designs people and creatures (turnaround front/true 3/4/side/back, the film's poses, face, hands, acting params); no rig code [DB 1; C; IN FORCE since 1 Dec]
- The main scary character: from Sol's reference + build prompt (look lock); Fable reads that prompt instead of writing a new spec and designs the other people. A monster is either kept in shadow (silhouette, eyes, hands, traces) or built from Sol's design, never a code-only design [C "Lock the look" rule 1; Jonny 3 Dec 17:18, was PR #474; IN FORCE]
- Opus designs sets, props and light, places the people at true scale and frames the shots [DB 2; IN FORCE]
- Self-check: sheets of every character (+3 acting poses), every set per light state, frame 0 and held moment full size, three named details of love per sheet, the DB checklist, a 360x640 phone sheet and the measuring pass; judge every still WITH the finish on (oldcel finish, grade, grain): bare code stills mislead (Bodom) [DB; DG A12; IN FORCE]
- One early Fable check: ≤15 items tagged with a guide section or NEW, last line `DESIGN: PASS`/`FIX <n>`; no second round (a second check only when Jonny asks: `fable-ok:`); the director confirms each fix on its still + a 12 fps strip of held poses; design ends at one fix round and every left-over gets an owner: a named fix in one board slice, a staging workaround, or a named departure on Jonny's draft card, never a silent known glitch [DB 3; CARD design; IN FORCE, owners ON TRIAL since 4 Dec]
- Design is a gate: no shot, board or builder task before it passes; then NEW kinds go into the guide + scoreboard, people and set items apart [DB 4-5; DG C; IN FORCE]
- Reuse rooms, props, side characters where they fit, never instead of a needed design [W "Reuse"; IN FORCE]
- Bar: Tiger at the Door, Sandman, Baba Yaga sheets; never again long bony fingers, boxy bodies, heads off necks, flat light [DB; IN FORCE]
- Folklore look = La Lechuza / Night Marchers, painterly and made by a human hand: old code as the base (legend.mjs, legend-mexico.mjs, legend-hawaii.mjs), colour by the beat (MOODS + mood(threat) + grade), painted light, hand-placed detail in every frame, people drawn the legend.mjs way (kit skins only for crime), never mixed with the crime look (dancing plague style) either way, creatures at the Lechuza owl's detail, big in frame [DG "The folklore look"; Jonny 3 Dec 2026; IN FORCE]
- Crime look = the dancing plague test / Hinterkaifeck: old hand-inked cel caricatures as kit `oldcel` skins, solid lit pinhole-3D sets with a travelling camera, warm light pools, old-film finish, loving detail in every frame; old code as the base (oldcel.mjs, crime-hk.mjs, crime-hk-rooms.mjs, oldcel-finish.mjs); never mixed with the folklore look either way [DG "The crime look"; Jonny 3 Dec 2026; IN FORCE]
- Hand-made, not AI-looking: seeded wobble, marks placed one by one, no glossy gradients, perfect symmetry or generic glow [m:handmade-detail-not-ai (memory only); IN FORCE]
- Loving detail on hero shots first; ≥3 story props per set; people with face shading, hair strands, cloth folds [DB; DG A9-A10; m:more-detail-crime; IN FORCE]
- Simple hands, the one exception: one silhouette, clear thumb, 3-4 short lobes, no knuckles or nails (`attachedArm` 'simple'); detail goes into pose and contact [M; DB; IN FORCE since 1 Dec]
- Heads stay on necks (`attachedNeck`); every character has acting params, a creature its own motion [DB; DG A4; IN FORCE]
- Frame 0 moves from 0.3-0.8 s and never freezes; subject travels ≥150 px in 1.8 s; 0-2.5 s strip at 12 fps on the sheet [DB; DG A11; IN FORCE]
- No lettering or print-like marks in designs; no foreground grass layer; whole frame sharp; cast colours never darkened; animals real [DB; DG B12; m:no-foreground-grass (memory only); S5; IN FORCE]

**Guide numbers** [DG; IN FORCE, living paper]
- Per shot: read sentence -> naming view -> size + camera (height, distance, pitch) -> block in black at 360x640 -> bodies -> light -> detail -> measure [A0]
- Phone = frame/3: under 150 px is a blob, a line under 6 px is gone [A1]
- Threat in frame 0 ≥25 % of height (480-520 px); later 40-45 % width or 640 px tall; acting face ≥30 % width (220 px medium); group heads 150 px; hero prop 220 px; acting hand 150 px; key detail 70 px; lines 6-9 px [A1]
- Dead area ≤20 %; 60 px edge margin; eyes at y ≥780, hat tops y ≥520; nothing brighter than the subject [A1]
- Head:height adult 1:6.4, child 1:5; heavy man shoulders 2.6-2.8 heads, height 2.6-2.8 x shoulders; true 3/4 default; seated thighs 0.35-0.4; a pose held >1 s gets a second key pose [A2, A4]
- Night: mean luminance ≥22 % (≥25 % first 8 s, ≤40 %), near-black ≤30 %; one warm pool ~250 px, 2:1; dark threat on a pale patch with a 3-4 px rim [A8]
- Fix rounds fix the cause, re-measure the figure, add nothing new; Part B goes to the builder with the board brief [A13; B]

## 3. Board and rough draft

- The director writes the SPEC shot spec per shot (story, must-see before next beat, where, looks and why, acting with times, props and grips, camera numbers, light, sound, ref, NOT, check), sent with BRIEF, no empty line [C; SPEC; ON TRIAL since 2 Dec]
- The builder types it in, never chooses; an empty or contradicting line = BLOCKED; report ≤150 words [C; builder.md; ON TRIAL since 2 Dec]
- Fixes as numbered lists (FIX, WRONG, DO with a number, DONE WHEN, DON'T TOUCH); the round ladder in cost.md rule 8: 2 rounds (round 2 with measured targets), then one Opus builder (`opus-rule: failed-twice`), then a staging workaround or named departure [C; SPEC; ON TRIAL since 4 Dec]
- Builder size: 2-4 shots or at most 5 items per brief, so a job fits under 80k; a builder that stopped with items left gives its LEARNED bullets to the series findings file and a fresh builder READs that [C; BRIEF; ON TRIAL since 4 Dec]
- `NOTES.md` beside the board is the director's log (<80 lines, numbers), never read at a thread start; `HANDOFF.md` beside it is read first by a new thread and after a compaction [W; NOTES; HANDOFF; IN FORCE, HANDOFF ON TRIAL since 4 Dec]
- First step: `node tools/ledger.mjs`, note the count the fix on test should lower, pick the comparison video [W loop 1-2; ON TRIAL since 25 Nov]
- The third repeat of a step for the same reason: stop, note it, change route [W loop 3; IN FORCE]
- Every shot a picture worth looking at, real set behind; characters act in every shot (head, breath, hands, cloth, blinks, weight); a push over a fixed pose is a held drawing [S5; m:loving-detail-character-motion; DG B9; IN FORCE]
- Keep moving: push or drift on every shot, new framing per line in long shots, cut 0.1-0.2 s after an action [m:keep-motion-cut-fast (memory only); ON TRIAL since 20 Nov, no verdict]
- No shot over ~1.8 s in the first half unless something moves; energy high-low-high [S5; IN FORCE]
- Write what carries over each cut (hands, props, doors, light); a new shot starts from the last pose; light follows its cause [DG B3-B4; IN FORCE]
- svg2d: one rig with moving keys, never a cross-dissolve; `ns()` not `n()`; scenes export `probe(t)`; prop changes on `cut(t)` or earlier [CL; DG B7; IN FORCE]
- A prop still bad after one fix round is cut [CL; IN FORCE]
- Draft 1 carries the drama, narrator and real music; the peak gets body motion + line + camera shake [CL; IN FORCE]
- Jonny's panels are the target: one shot per panel; departures asked before the build [S5; WC; IN FORCE]
- 3D potato clips only: `clip-template.mjs`, PANELS.md + staging proof + review A before builders, `qa/clear.mjs` + `qa/camfit.mjs` before layouts, holds via `grips.mjs`, 1 frame per 10 cm of hand travel, palm turns over 6-8 frames, only the director writes `allowClip` windows, grip rules 1-16 [W; WC; CG; M; IN FORCE]
- Before the draft goes out: every body and held prop on a 1 fps sheet, a close still per contact, 15 fps strips of grabs and releases [CL; S5; IN FORCE]
- Arm check BEFORE the draft render (Jonny, 2 Dec: "the arms should be checked even before the draft so we dont waste token on double checks"): the builder runs `node tools/svg2d/armcheck.mjs <board> --lib <lib>` right after the board is built (seconds, no render); a rig with its own arms calls `logArm`; the director fixes or marks "intended" every WARN before the first draft render, so neither Jonny nor Sol spends a look on arms; `tools/svg2d/handcheck.mjs` the same way for hands (3 Dec; a rig with its own hands calls `logHand`) and `contactcheck.mjs` for held props, props on surfaces and planted feet (3 Dec; `logProp` / `logSurface` / `logFoot`); contacts are computed with lib/contacts.mjs `gripTarget` / `heldProp` / `restOn` / `plantFeet`, never placed by eye (Jonny 3 Dec: "sounds good"); `cutcheck.mjs` for continuity across cuts (a cut to a new moment: `cut: "time"`) [W Sol 4; ON TRIAL since 2 Dec: Sol round 1 arm items near 0 (Setagaya: 17 of 40)]
- Precheck (also on the draft): `node tools/svg2d/precheck.mjs --scene --video --lib`; fix each finding or mark "intended: <why>" [W Sol 4; ON TRIAL since 1 Dec: next 4 videos, Sol round 1 under 15 (now 39)]
- **Only proven moves (Jonny, 3 Dec 2026, ON TRIAL):** a body move between poses (walk, sit-to-stand, kneel, stumble, turn, reach) comes from a move already proven on a character's motion sheet (Sol-checked at design time); the shot spec names the move, not a hand-made in-between. A move the film needs that is not proven yet is built and checked on the motion sheet first, then used. Characters move as much as before. [C; ON TRIAL since 3 Dec]
- **Builder self-check, one pass, no loops (Jonny, 3 Dec 2026, ON TRIAL):** before handing back, the builder looks at its own strips ONCE against the watch list and design-guide Part B, fixes what it finds in ONE pass, and hands back; anything still wrong after that one pass goes into the report as OPEN with its shot and time, never a second self-check round. Jonny: builders must not "run in loops and waste token before handing the work". [C; ON TRIAL since 3 Dec]

## 4. Story check with Jonny

- New videos: no rough-draft story check. Jonny locks the story shot by shot in the story thread and OKs the look lock before any design code; the next thing he sees is the draft = final. The look is frozen from the look lock on [C "Lock the look"; W Sol top box; ON TRIAL since 3 Dec]
- A logic fix that changes the approved story goes to him as a question with a default [W Sol 4; IN FORCE]
- A glitch he reports is described back (time, what, why), fixed, shown in a before/after strip; every note answered in the same turn [CL; CG 11; m:wind-too-loud (memory only); IN FORCE]
- An OK given to avoid a remake is weak; when unsure about a look, ask before the final [m:no-projected-plates (memory only); IN FORCE]

## 5. Sol round(s)

- **Sol checks each part right after it is built (one run per part, or all parts in one PC batch), one fresh fix batch fixes it (items grouped by slice file), and the draft (board-render crf 17, final mix, posted speed 1.08x) is the final; details `docs/rules/cards/board.md`.** [W Sol; CARD board; ON TRIAL since 3 Dec / 4 Dec]

- Sol = GPT-6.2 Sol xhigh in Codex on Jonny's PC, own Remote Control session, never the video file [W Sol 3; IN FORCE]
- The prompt is SOL filled: story chain with times, his notes, KNOWN AND INTENDED from PRECHECK.md, sheet and strip paths, his watch list (movement; arms, feet, heads, necks; contacts; unnatural scenes; glitches; logic), last line VERDICT [SOL; IN FORCE since 2 Dec]
- Sol on medium/high for images and design help, xhigh only for glitch checks [m:design-questions-to-sol (memory only); IN FORCE]
- The director decides every fix (acting, camera, story too) and sends a builder a numbered list with the how [C "The four rules" 3; ON TRIAL since 2 Dec]
- A builder's FIXED is a claim: each fix names its strip frame, which the director opens; no frame = not fixed [CL; IN FORCE]
- One Sol check per part; one fresh fix batch, ONE pass, a second only for blocking glitches by a fresh builder with LEARNED; the rest OPEN with an owner, taste items on the draft card; no Sol round after the draft unless Jonny asks [W Sol top box; CARD board; ON TRIAL since 3 Dec]
- After round 1, sort items into DG B1-B12 or NEW; round-1 count into the ledger row [W; DG C; IN FORCE]
- A movement or body bug on a kit figure (Sol, a check, Fable or Jonny) is fixed in the kit, never in the board, with a selftest or sheet guard and a MOVES.md fix-log row; a design cause any character could share becomes a line in kit/SKIN-RULES.md [CK 7; IN FORCE since 3 Dec]

## 6. Final render, cover, post pack, delivery

- New videos: his OK on the draft is the delivery, no separate full render; full renders run on the board-render farm (`node tools/svg2d/farm.mjs <board.mjs> --name <video>`, ~10 min), never in a container (Erlking 3 Dec: 10 min instead of ~2.5 h) [W rule 7; C "Lock the look" 3; IN FORCE]
- Look at the final's contact and phone sheets yourself; no review B unless the cut changed [W 7; IN FORCE]
- Posted speed 1.08x (`tools/svg2d/posted-speed.mjs`): `node tools/svg2d/speed.mjs <final-1x.mp4>` [P; 1.05x from 1 Dec, 1.08x ON TRIAL since 3 Dec]
- Covers painted in Codex from a prompt + 2-3 clean frames, never a render frame; deliver lettered + clean [P; IN FORCE since 28 Nov]
- Crime and folklore covers: the title only, "bone" style, `python3 tools/cover-title.py` [P; IN FORCE since 1 Dec]
- Covers to `/mnt/project-files/covers/<series>/<video>/<video>-cover-<A|B>-lettered.jpg` and `-clean.jpg` + a line in `covers/INDEX.md` [P; IN FORCE]
- PC files (Sol, Codex covers) come into the cloud with `device_stage_files` on `D:\viral engine` from a thread that did NOT start the Remote Control session (its folder tools stay gone); Jonny drags nothing; the PC's git can't push [C "Lock the look" rule 4; ON TRIAL since 3 Dec]
- Gate report ≤200 words: WATCH, CHANGED, BROKEN/UNKNOWN, DECIDED, QUESTIONS with defaults, POST PACK; the rest in DELIVERY.md (checks, Sol rounds, LEFT list, 5 risky.mjs times, self-review, windows, rule lines added, Fable item counts people vs sets) [W Delivery; DB; IN FORCE]
- Post pack on every delivery and every go: title ≤6 words = caption line 1 (situation, takes a side, 2 alternates); line 2 "Which one are you, ... or ...?"; `#funnyanimation #animation` + 1 tag (folklore: `#folklore #animation` + 1 legend tag); poll; playlist; slot 07-09 or 22-24 Berlin; the 0 s label text [P; IN FORCE]
- Same file to TikTok, Reels, Shorts [P; IN FORCE, see end #20]
- Titles, merges and post packs in a short thread; open the PR when the final passed [W 7; IN FORCE]
- The PotatoBrawl account carries the potato cast only [IDX (memory only); IN FORCE]
- **Covers in the small T4 thread (4 Dec 2026 16:25, ON TRIAL):** T4 does delivery, covers and the loop and stays small; a late question about a delivered video goes to it or a new thread, never to a big earlier thread [CARD delivery]
- **Chores go to the clerk (Jonny, 3 Dec 2026, ON TRIAL):** cover lettering, the post pack draft, the ledger row, covers/INDEX.md, merge prep and NOTES/memory notes run in a `clerk` subagent (`.claude/agents/clerk.md`, Sonnet, medium) from a short checklist with the exact titles, numbers and paths, not in the director's thread. The director checks the post pack and posts the delivery message. [C; ON TRIAL since 3 Dec]

## 7. Improvement loop and ledger

- One ledger row via `node tools/ledger.mjs add` (length, new things, lookups, layout runs, check-fix rounds, full renders, waiting steps, fails seen/unseen, minutes, model, cost, Jonny's score and notes; unknown = `?`), counts from `tools/ledger-count.mjs` [W loop 5; IN FORCE]
- Trial extras: thread cost (`get_session` cost_usd), size per step, Sol round-1 count, Fable items people vs sets [C; DB; ON TRIAL since 2 Dec]
- Judge the fix on test against the comparison video: lower count + held score keeps it; no drop in two videos removes it [W 6; IN FORCE]
- One next fix: a fault Jonny saw first, else the biggest waste; build it deep (engine default, then check, then template, a rule line last); cheaper than it saves over 3 videos; one small PR on the clip's go [W 7-9; IN FORCE]
- Design guide updated after Fable's check and Sol round 1 in the video's PR, under 520 lines [DG C; IN FORCE]
- Every fifth video prune unused checks, tools and rule lines [W 10; DG C4; IN FORCE]
- Storage: old videos don't matter, lessons stay; offer a weekly cleanup [m-file pc-and-storage-facts (memory only); IN FORCE]

## Conflicts and stale rules

Numbers kept; the RESOLVED items were removed 4 Dec 2026.

3. **Who writes the board.** W "Why the director writes the clip", Roles and m:builders-not-creative (8 Nov) vs C (2 Dec). Win: C for the trial (latest); mark the 8 Nov text suspended.
5. **Length.** S1 "about 80 s", IDX "80 s", O "12-20 s", m:short-attention, m:growth-rules vs 90-120 s (1 Dec). Win: 90-120 s. Note for Jonny: the 2 Dec read had all top 8 at 63-82 s and no good curve above ~85 s.
6. **Caption reveal.** CL "never word by word" and WC kinetic pop vs S3 word by word, fixed layout (his card, 27 Nov). Win: S3.
7. **Burned-in text.** S2 "hook caption from frame 0", "Stake first" on-screen words, part-hook number text, O `act.emote` words, m:captions-hook, m:hook-caption vs no lettering (25 Nov) and no banner (28 Nov). Win: no lettering; delete the old lines, mark the memory files superseded.
8. **Story text.** DB "no lettering anywhere", DG A10/B12 vs Jonny 30 Nov: a message the story quotes may be readable. Win: Jonny (his decision; DG is Fable's paper); add the exception.
9. **Ending.** S5 "hold the last shot 1.5-2 s", O "loop into the start" vs IDX "end on the punchline" (20 Nov), myth "no tail", hook pattern "fast end" (25 Nov). Win: fast end on the payoff with only a breath for line and music; ask the number.
10. **Calm length.** S4 "calm stretches 5-8 s" vs m:calm-before-storm "1.5-3 s beats", the 2.5 s framing rule, O "something new every 2 s", S5 "≤1.8 s shots in the first half". Proposed: a calm stretch up to 5-8 s built from 2-3 beats of 1.5-3 s, each a new framing, never in the first 10 s; Jonny to confirm.
11. **Opening shape.** S2 "Stake first: never a name", "five opening rules" (two characters medium-wide), O "frame 0 two-shot" vs spine "name first" and the 28-29 Nov first-second rules. Win: 28-29 Nov; mark the older ones potato-era.
12. **Hook order.** m:hook-pattern (25 Nov, question second) vs S2 "command before question" (29 Nov). Win: S2.
13. **Open on the name.** IDX and pc-and-storage-facts "his rule stands" vs S2 "follow the data" (30 Nov 22:37). Win: S2; fix both memory lines.
14. **Spine status.** S1 says every video; memory says PR #299 was held as a trial (22 Nov), no verdict; "you" situations exempt court and heaven/hell. Keep in force as on main, add the exception, ask for the verdict.
15. **Speed.** S1 "sped up 10-25 %", S5 "other series not decided", m:true-crime 1.15x, m:voices-faster 20 % vs 1.05x posted + voices x1.15. Win: the latter; delete the rest.
16. **Music default.** O `puppet/beat.mjs` bed and signature sounds vs S4 recorded orchestra, realistic sounds. Win: S4; label O's defaults 3D-potato only.
17. **Depth of field, impact frames.** WC lab picks (`set.focus`, `act.impact` stars) vs S5 "no depth of field", m:clean-render "no impact frames". Win: S5.
19. **Codex model.** I: cheap driver on low vs memory: Sol medium for covers and design. Win: Sol medium for covers (28 Nov); write both into I.
20. **Shorts.** P "post every video on Shorts" vs IDX (20 Nov): only videos with a good TikTok curve. Win: memory (his later practice); update P.
21. **Known glitches.** IDX "fix known glitches before showing" vs W rule 2 (only beat-hiding faults before the story check). Win: W (the memory file's own update agrees); fix IDX.
23. **Sol as editor** (m:voices-faster-sol-edit-before-post, 25 Nov): never in W, no slot under one round. Ask if it still applies.
24. **Stale files.** SR "as of 15 Nov" (ancient aliens a main format, no folklore or crime series); W's gate-report POST PACK lacks the folklore tags; "OPENER A/B" is potato-era; creative-director.md still lists reviews A and B.
25. **Trials past judging, no verdict:** the Sol check (18 Nov, "after six videos"; later decisions imply adopted); review B on the draft (10 Nov); vocab + ledger.mjs (25 Nov); waiver budget; stake first (12 Nov); the 15 and 18 Nov story trials; keep-motion (20 Nov); power words (26 Nov); first second + anchor (28 Nov); T1-T6 (its three videos are done); O1-O4; the 8-line TikTok rule (25 Nov, memory only). Suggest one verdict pass on the 2 Dec retention read.
26. **Duplicates.** Three memory files hold the 30 Nov bored check; two the hook caption; cause and effect sits in S1, W, T2; the design split in W, DB, I, DG, the agent file, IDX; caption placement in S3, O, DG; realistic sounds in S4, O; "look before you send" in S5, CL; hand numbers in W, O, CG; the post pack in P, W. Keep one home each and point to it.

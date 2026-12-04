# NOTES: crime malloy (Iron Mike Malloy, Bronx 1933). Director working memory

## STATE (build thread 1 hand-off, 4 Dec 2026 ~14:35 Berlin)
- Build thread 1 "Build Iron Mike Malloy crime video" handed over at 210k context, cost $18.0 (thread incl. agents so far).
- LOOK LOCKED: Jonny 14:20 Berlin "Use these five" (card). Refs + Sol build prompts: design/sol/malloy-{1-sheet,2-frame0,3-snow,4-hat,5-gas}.png + design/sol/BUILD-PROMPTS.md (section n = image n). Look brief design/LOOK-BRIEF.md. Copies + overview: /mnt/project-files/videos/old-cartoon/crime-malloy/sol-look/.
- VOICES DONE (section "Voices" at the end). out/ is gitignored: copy /mnt/project-files/videos/old-cartoon/crime-malloy/vo/*.wav + *.words.json into out/malloy/vo/ in a new container.
- DESIGN SPECS DONE: DESIGN-PEOPLE.md (Fable; kit oldcel skins, sections 0-8, open items all taken as default), DESIGN-SETS.md (Opus; sets A bar, B stair, C street + cab, D park, E room, PROPS table, builder split; "Director's answers" at the end WIN).
- ROUTE (director 14:30): the Sol hero stills (S01 frame 0, S34 park, S44 street, S61 room) are FLAT screen-space compositions at Sol's pixel coordinates (BUILD-PROMPTS gives them), in separate layers so the movers work; push-in = uniform scale about the focus. 3D sets only for other cameras where they already read (Changeling lesson: 3D fitting burns ~120k). Heavy dark ink on every shape (the oldcel look).
- KIT TRIAL: kit additions in tools/svg2d/lib/kit/ (mitten.mjs mitten({pose: relax|open|grip|hold|thumbup|point|pinch}), face.mjs kitEye(), PROPS.mike/mikeBig/tony/red/undertaker/fruit/plain + CRIME_SETS, waistUp). Guards in tools/svg2d/kit-selftest.mjs section 5.
- BUILT (v0, all far below Sol, fix round 1 running at hand-off; reports in their commits):
  - Mike: tools/svg2d/lib/crime-malloy-mike.mjs + scenes/malloy-mike-sheet.mjs. v0 8302187: faded fills, white face blocks, maroon nose, squint eyes, puffed coat. Fix r1 (5 items) running -> design/mike-kit-sheet-r1.png, mike-kit-compare-r1.jpg.
  - Street/cab/park: lib/crime-malloy-out.mjs + scenes/malloy-out-sheet.mjs (7a19439). Fix r1 running (trees as snow-ridged branches, S34/S44 at Sol pixels, store front, cobbles) -> out-compare-S34-r1.jpg, out-compare-S44-r1.jpg.
  - Stair/room/props: lib/crime-malloy-room.mjs + scenes/malloy-room-sheet.mjs (49f842a; 36 props propXxx(o) + PROP_INFO, stair OK). Fix r1 running (E4 flat at Sol pixels, luminance 22-40 %, ink, hand strip) -> malloy-E4-compare-r1.jpg.
  - All sheets: /mnt/project-files/videos/old-cartoon/crime-malloy/design/.
- Mike r1 DONE 48b6521: hex/head/nose/eyes/standing coat PASS; OPEN: delight card tumbler clipped, slump head oversized + cropped, seated coat hem crude, shoulders slightly round. The oldcel finish darkens hat/coat (#744A33 -> #462819) and its 2 px colour shift ghosts the ink: director to judge the finish params on a full frame (Sol refs are not darkened).
- Street/park r1 DONE 39e3836: parkSol(t,o) + streetSol(f,o) flat at Sol pixels (PARKLIPS for breath), sheet shot C4S = S44 compare frame; luminance S34 44.3 %, S44 30.8 %. OPEN: mid/far twigs sparse, bench back crude, footprints bunch, lamp base ~30 px low, awning + cab tail rough, cobbles flat (no wet sheen, slush like pancakes). Compares: out-compare-S34-r1.jpg / -S44-r1.jpg.
- Room/props r1 DONE 60240e6: e4Flat (S61 flat layers, Mike mitten hook setMittenHook), tap3/lamp3 on their wall, props ink >= 4 px, hand strip S60-S62 on E4 layers; luminance E0-E5 22.8-25.0 %. OPEN: B0 stair 20.4 % (<22), E1 still 3D with a crude placeholder Mike, pillow smaller + floor cooler than Sol. CHECK: builder said 'traced from Sol' for E4: confirm it is coded shapes at Sol positions, not a vector trace (no tracing rule). Compare: malloy-E4-compare-r1.jpg.
- All three r1 fixers finished; nothing is running in build thread 1.
- NEXT (build thread 2):
  1. Read the three r1 compares; a second fix round only for items still OPEN (max 2 builder rounds per item, then Opus senior builder).
  2. Bar builder: lib/crime-malloy-bar.mjs = DESIGN-SETS section A + split B1 (frame 0 flat at Sol pixels from BUILD-PROMPTS 2; imports room props).
  3. Cast builder: Tony, Red, undertaker, fruit man, small parts as kit oldcel skins (DESIGN-PEOPLE 4-8) in lib/crime-malloy-cast.mjs.
  4. Combined sheets -> ONE Fable check (creative-director, design-brief "Fable's check prompt") -> one builder fix round.
  5. Shot spec by part (helper, ~20 shots each, from STORY.md shot lines) -> board by part (builders) -> Sol per part on the PC -> farm render (draft = final) at 1.08x -> delivery (post pack, loop; cover in its own thread).
- Cost hooks are NOT installed in cloud threads started without the Setup script: every builder brief carries "stop at 160k". Builders v0 ran to 187-215k anyway: give each at most 3-4 items.
- PC: a thread that starts Remote Control loses its folder tools; Sol results were fetched by another thread (Tokoloshe) on the coordinator's ask.

## Story hand-off (4 Dec 2026 ~13:45 Berlin, kept for reference)
- Story thread: "Make Iron Mike Malloy crime video" (coordinator spawn 4 Dec 12:55 Berlin). Case picked by Jonny 13:02 from the Weird Crimes podcast list (card).
- Files (branch crime-malloy): FACTS.md (sources, conflicts, kept out), OPTIONS.md (4 hooks, 3 anchors, 3 endings, music mood), STORY.md v2 (62 shots, SHOT-SPEC columns, ladders, curiosity chain, boredom table, "Review applied"), lines.json L01-L34 (N reaper-ref, M wizard-ref), SWIPE-REVIEW-v1.md (fresh reviewer, all 20 rows applied). Jonny copy: /mnt/project-files/videos/old-cartoon/crime-malloy/story-v2.md.
- hookcheck PASS; ~111 s posted at 1.08x (276 words, 3.1 s silent beats).
- STORY LOCKED 4 Dec 13:27 Berlin: Jonny "i like the story and your picks. go." = hook 1 ("Never trust a free drink.") + anchor L05 "And they were only getting started." + ending E1 (glass rolls to the hose). After the lock only fixes, no story rewrites.
- NEXT (build thread): voices (Sonnet) + Opus look brief + Sol main figure Mike + 3-5 strong images -> Jonny look OK, then designs.
- Fact care: never say "Iron Mike" aloud (papers: "Mike the Durable"); payout = "over a thousand dollars" (sources $3,500 vs $1,800); no paid doctor, no double indemnity, no lookalike plan; certificate line = "never said gas"; caught by bar talk, not the claim; start Jan 1933.
- Open (known): electric-chair line at ~82 % (rule 70-80 %); bucket carrier is a faceless third gang member (no source).

## Build plan after the lock (cost rules 4 Dec)
- LOOK: crime only = Hinterkaifeck hand-inked old cartoon (design-guide "The crime look"), never the folklore painterly look. Style-ref sheet style-ref-hk.png goes with every Sol prompt.
- KIT TRIAL (docs/rules/character-kit.md section 5): cast as kit oldcel skins only (Mike, Tony Marino, Red Murphy, undertaker, Hershey Green, gang extras, insurance man, police). Measure people code < 40 KB, Sol hand/foot items half, people $.
- Order: Opus half-page look brief -> Sol: Mike (main figure) + 3-5 strongest images (frame 0 antifreeze pour, snow park, cab headlights + spinning hat, crutch return, gas hose + glass) + build prompts -> Jonny look OK once -> Fable DESIGN-PEOPLE.md once to the picked sheets -> Opus sets spec -> Sonnet builders (max 3, brief carries the 160k stop: hooks not installed in this thread) -> one Fable check -> shot spec by part -> board by part, Sol per part before the draft -> farm render -> draft = final at 1.08x.
- Voices after lock (Sonnet). Music mood in OPTIONS.md. Cover in its own short clerk thread. Delivery: post pack (#truecrime #animation + 1 case tag per crime pack) + improvement loop.
- Story thread cost: $8.97 at hand-off (incl. agents; thread at 204k context, over the 200k hand-off line).

## Voices (4 Dec 2026, read-lines.py VoxCPM2, tempo x1.15)
- Folder: out/malloy/vo (gitignored, L01-L34 .wav + .words.json); copy + all-lines.mp3 (0.3 s gaps, 118.4 s) in /mnt/project-files/videos/old-cartoon/crime-malloy/vo/.
- Total spoken: 108.2 s at x1.15 (34 lines, 1.27 s L16 to 5.53 s L08); per-line lengths: out/malloy/vo/lengths.txt (the tool writes none; made after the read).
- Checks: no MUFFLED, no LONG run-on, voiceedges --tails-only clean (no tail cut). Whisper misses are numeral/spelling forms only (L04 ahh, L08 Insure/Ensure, L23 evenin', L25 and L29 numbers), audible text matches.
- Open for the listen: L33 (22.5 % above 3 kHz, quiet bitter line, brightest take); L07, L12, L30 end ~0.8 s after the last word (breath/tail, under the 1.5 s guard).
- No line failed its retries; no text was rewritten.

# NOTES: crime-bodom (Lake Bodom murders, Espoo, Finland, 5 June 1960)

## BUILD STATE part 4 (build thread 4 "Draft Lake Bodom true crime video", 3 Dec 2026 from 20:07 Berlin)
- Plate JSONs are gitignored: retrace in every new container: `python3 tools/svg2d/plate-trace.py assets/plates/bodom/src/bodom-plate-<p>.png --id <p>`
  for p01 p02 p03 p06; pieces: `--id standingA --box 0,0,1086,724` / `standingB --box 0,724,1086,1448` on k1a, `flatHigh` / `flatLow` same boxes on k1b,
  all with `--key "#00b140"` (sizes match the tent2d PIECES table). pip install vtracer first.
- p06.layers.json (22ccf96); shots 3 + 21 on p06 (485ba8d, fix r1: tent scale 0.78, open hands, carpenter rebuilt). Board v0
  tools/svg2d/scenes/bodom.mjs (bae5266, 114.03 s, framecheck 0 FAIL; sheet /mnt/project-files/videos/old-cartoon/crime-bodom/board/board-v0-sheet.jpg).
- JONNY PICKED 20:18 Berlin (card) "Reuse the six sets": every shot at the same place moves onto the painted plates: p01 1/4/15/16, p02 10/11,
  p03 2/17/18/19/33, p06 3/5/20/21/22/26 + p06 relit GOLD 8a/8b/8c/9 and DAWN 13/14. No new Sol painting. Code sets only for 6, 7, 12, 23, 24, 25a/b,
  27-32, 34 (people swap still to do there).
- Row modules (own files, import H from bodom-p25-shots.mjs read-only): bodom-p25-tent (4,10,15,16), -shore (2,17,19,33), -site (5,20,22,26),
  -gold (relight + 8a-c, 9, 13, 14); 12 on p03 too (cold dawn). Board dispatch: PLATE_MODS in scenes/bodom.mjs.
- Fable check 2 (FABLE-CHECK-2.md) fixed in 3 builder rounds. Mix: bd-mix.mjs (vo from /mnt/project-files/.../crime-bodom/vo, 95 cues).
- Jonny 21:38 Berlin card: SKIP the Sol check, send the draft. DRAFT 1 = /mnt/project-files/videos/old-cartoon/crime-bodom/final/bodom-final.mp4
  (108.6 s at 1.05x; board1 render 3 parallel board-render --live chunks; --live needed: the snapshot can't find gitignored plate JSON).
  Known weak: 31 old Nils back of head = flat grey disc; 6 black gavel pillar; 14 ignition insert looks like a clock.
- NEXT: Jonny's view of the draft -> fixes he names (shot cache) -> cover (Codex on his PC, no weapon) -> post pack (written: crime-bodom/post-pack.md) -> loop.

## HAND-OFF for build thread 4 (rewritten 3 Dec 2026 ~20:10 Berlin; head after this commit)
- ROUTE (final, Jonny 19:55 Berlin "sol should just be used for strong images", card "six hero shots only"): shots 1, 3, 11, 18,
  21, 33 = Sol-painted EMPTY plates traced to vector (tools/svg2d/plate-trace.py, pip vtracer; JSON gitignored; sources
  assets/plates/bodom/src/; layers storyboards/series/crime/bodom/plates/*.layers.json) + 2.5D parallax (tools/svg2d/lib/plate25.mjs)
  + code people/motion on top + oldcel finish. Plates: p01 (shots 1, also 4/15/16), p02 (11), p03 (2, 18, 33), p06 (3, 21: src in,
  NEEDS p06.layers.json + trace), tent pieces k1a/k1b (tools/svg2d/lib/bodom-tent2d.mjs). ALL OTHER SHOTS = code sets3 libs (cdf4c2a)
  with the same people + oldcel finish. PLATES-PLAN.md rows p04/p05/p07-p14/k2 are DROPPED; its T-chunk plan holds for the six only.
- Jonny 18:48: images near Sol's quality, must not look imported, never still. 19:51 on proof v1: "bodies cut off [11] ... the rest
  is good" -> KEEP CODE PEOPLE.
- PROOF v2 (shots 1, 11, 18; tools/svg2d/lib/bodom-p25-shots.mjs + scenes/bodom-proof.mjs; run out/bodom/proof/run-v2.sh + pack-v2.sh)
  -> /mnt/project-files/videos/old-cartoon/crime-bodom/proof/bodom-proof-v2.mp4 + proof-vs-sol-v2.jpg (sent ~20:10 Berlin).
  Fixed: 11 one olive blanket over all four (no cut-off bags), Nils eyes closed; 1 Sol's shadow traced (hat, shoulders, raised knife),
  arm push 60 px, blade ~150 px above Maila; 18 mist = flat stepped bands, pole break ~150 px.
  STILL WEAK (fix in the board): 1 big round glow left of the blade looks odd, shadow lighter than Sol (opacity 0.4); 18 mist a
  striped wedge, faint, grey bands at frame top, tent jumps at the cut to flat (~1.1 s), Sol's 18 shows the tent MID-collapse.
- Sol on PC: RC + codex exec (gpt-6.2-sol medium, full paths, -C, prompt before -i, no leading cd). Folder tools do NOT come back
  after an RC stops: RC opens Explorer (explorer.exe /select,...) and Jonny drags the PNGs in. PC: D:\viral engine\out\sol-bodom-hero\.
  Copies: /mnt/project-files/videos/old-cartoon/crime-bodom/sol-hero/ (hero 01/03/11/18/21/33 = composition targets; 01: no boots).
- NEXT: Jonny's view of proof v2 -> trace p06 + build 3/21 -> one Fable check -> board (all shots) -> Sol check per part ->
  draft = final -> cover (no weapon) -> post pack -> improvement loop. Still open: Jonny's OK on the teens' look.

## BUILD STATE part 3 (build thread 3, 3 Dec 2026 from 17:45 Berlin)
- Cast fix r1 DONE (c1: adult profile faces, HK mitt close hands, far-arm shade, judges stand; c2: K5 one outline, K4 sunk head +
  flat forearm (arm targets live in the sheet: hand [3.8, sh+0.2, 0.6], elbow [2.7, sh+0.4, 1.3]: the board must copy them),
  K2 real boots + drops, K1 push 151 px). Sheets out/bodom/hk-cast-c1/, hk-cast-c2/.
- Hero pass 1 + far/rooms/2004 fix lists DONE (cdf4c2a). Director read: 1 and 2 OK, 3/11/18/21 weak (cold, flat, 11 bags read
  as pots, 21 Nils a blob); oldcel finish on the stills closes part of the gap (scratch test), composition is the rest.
- 18:00 Berlin card to Jonny: Sol hero refs first* / one Opus round / board as is. Sol prompt ready: SOL-HERO-PROMPT.md
  (6 images 01/03/11/18/21/33; refs style-ref-hk.png (4 HK frames) + design-hk/teens-faces-hk-v1.jpg, both in
  /mnt/project-files/videos/old-cartoon/crime-bodom/sol-hero/).
- Open: Jonny's look OK on the teens; one Fable check after the hero refs; then board.

## HAND-OFF for build thread 3 (written 3 Dec 2026 ~17:25 Berlin; thread 2 cost $63.6 + $45.6 before = ~$109)
- LOOK: Hinterkaifeck (Jonny 16:22, full restyle 16:24; rule docs/rules/design-guide.md "The crime look", PR #473 merged).
- SPECS: DESIGN-PEOPLE-HK.md (people, kit skins), DESIGN-SETS-HK.md (3D sets, cameras sect. 7, chunks sect. 8), SHOT-SPEC-P1.md (1-17,
  ends 46.05 s board) + SHOT-SPEC-P2.md (18-34; its times SHIFT -2.52 s), SOUND-PICKS.md (Jonny 17:07: all sounds good, take 1).
- BUILT (all committed on crime-bodom): kit headK + HK sets + moves ride/pillion/helmetOff/lieSide/lieProne (97df0e3);
  sets3 libs: crime-bodom-sets3 (B1 light/camKeys), bodom-s3-shore, -tent, -props, -2004, -rooms, -shots (+ sheets under out/bodom/sets3/);
  people: crime-bodom-hk-people.mjs drawTeen (c80fc75). Voices out/bodom/vo (L05 cut at 2.10 s; copy in project files vo/).
- Kit fix DONE (kneel on HK sets, turn timing HK-only, prone nod -75 + binoc clearance, helmetOff dur (1.2 s ok to k 75 3/4), selftests all ok;
  shot 33 K6 kneel-up 1.6 s; lieProne + helmetOff changed on kit sets too: SHEET-PENDING, into part Sol check). D7/D8 below are SUPERSEDED by the restyle (all people are HK kit skins).
- Teens fix 1 DONE (curved face shade, same-hue garment shade, Seppo cap, chin sling, open hand). Sheets sent to Jonny 17:35 Berlin
  (/mnt/project-files/videos/old-cartoon/crime-bodom/design-hk/teens-*-hk-v1.jpg); his look answer PENDING (no answer = frozen).
- Cast DONE (crime-bodom-hk-cast.mjs: drawCast 15 ids, killerOutline(pose,t,o) stand/raise/push/arms, drawKiller k2/k4/k5/k6, close
  hands, bareFoot, oldShoe knot, kioskKeeper; sheets out/bodom/hk-cast/cast-0.50.png, killer-0.50.png, moves/). Director read: side
  cast reads HK (good). FIX LIST cast r1: (1) crowd side-view heads are blank pink blobs: give profiles nose/eye/ear/brow like the
  teens' side view; (2) K5: one smooth flat outline, hide kit shoulder/hip disc bumps; (3) K4 head + collar read as a hat: sunk head
  between hunched shoulders, forearm flat ON the canvas readable; (4) K2 real rubber boots (shaft, heel, tread, wet sheen, 3 drops),
  not a slipper; (5) K3 + close hands less stubby (longer fingers, mitten-simple, clear thumb); (6) far-arm shade on all figures
  (same hue darker); (7) judges stand (D6), not sit; (8) K1 push elbow 150 px.
- B6 far sets DONE (bodom-s3-far.mjs farFrame/farCam; sheets out/bodom/sets3/far/sheet-1..3.png). Its assumptions 1-8 accepted (8a/8b/8c
  split, 8c + 25b cameras made, 34 on P2 timing). FIX for B5: 25a lifted moss flap too big at 0.7 m (pull camera back / smaller flap),
  blocky moss; 7 yellow track shoulder; 33 too pale inside the mask, K6 + blond hair must read; 8c forest edge dark; 32 glint match to 12;
  spit reflection + tent shadow.
- NEXT: (1) people sheets to Jonny for the look OK (teens turn/faces + cast); (2) one Fable check of combined sheets vs HK v3 sheet;
  (3) B5 hero pass (1, 2, 3, 11, 12, 18, 21 + the FIX lists below for shore/tent/props/2004/rooms/shots); (4) board
  tools/svg2d/scenes/bodom.mjs per heist-rio NOTES "Board contract", people swapped into PEOPLE/placeholders, oldcel-finish pass,
  arm/hand/contact/cut/precheck; (5) Sol per part on Jonny's PC (his story go covers Sol); (6) draft = final 1.05x (Jonny 3 Dec 23:24 Berlin: +7% -> 1.1235x, 101.5 s); (7) cover + post pack + loop.
- Note: qa/contact.mjs fails in this container (no `three`); builders used PIL/ImageMagick montage.

## BUILD STATE part 2 (build thread 2, 3 Dec 2026 from 16:15 Berlin)
- 16:20 main merged in (kit #465/#467/#471: tools/svg2d/lib/kit, docs/rules/character-kit.md, kit/MOVES.md). Look-freeze card sent to Jonny (v2 sheets).
- Motion sheet read 16:25: only M5 roughly reads; M1 walk no stride, M2 riders stand on a box, M4 is arms out, M8/M9/M11 tip the whole
  body as a plank, M10 not visible. NOT PROVEN.
- D6 MOVES CUT BY STAGING (director): no M3 climb-off, M4 jump-down, M6 push, M8 lie-down, M9 kneel, M7 judges. Shot 8 starts with all
  four already off the bikes (Nils mid-helmet-off M5, Maila beside him, Seppo + Anja walk in from the second bike); shot 11 Nils
  already lying, only the eyes close; shot 25 the searcher's arm enters from frame top (arm + hand only, line walks behind);
  shot 31 judges already standing.
- D7 WALKERS ON THE KIT (oldcel look): carpenter (20), police + crowd (22), searchers (25), K6 blond man (33: kneel-up + walk away),
  K2 boots close (13) use kit skeleton + kit walk/stand/kneel moves with skins from DESIGN-PEOPLE 5-6 colours. Teens + K1/K3-K5
  stay on the bodom rig (frozen look).
- D8 BODOM-RIG MOVES to prove: M2 ride + pillion (seated astride, bumps), M5 helmet off, M10 head bow (readable at phone size),
  M11 binoculars lower (close faces, shot 34), Seppo pockets key (9). Bag kick (4) + finger twitch (3) are acting on the board.
- 16:24 Jonny: Hinterkaifeck look, FULL RESTYLE (people as kit oldcel skins = DESIGN-PEOPLE-HK.md by Fable; 3D sets + travelling
  camera = DESIGN-SETS-HK.md by Opus helper); D7/D8 builders stopped. Crime look rule PR #473 (stacked on #472), Jonny "add them" 16:26.
- SHOT-SPEC-P2.md done (18-34; shot 18 at 48.57 s board, total 116.55 s board = 111.0 s posted). Director answers to its questions:
  keep the 3 added silences; keep L22 tail as 25b; soft jouhikko as the blond man stands; 33 not longer (gone in 34); 27 campers = kit walkers.

- SHOT-SPEC-P1.md done (1-17, shot 8 = 8a/8b/8c): shots 1-17 end at 46.05 s board -> P2 times SHIFT -2.52 s (P2 assumed 48.57);
  board total ~114.0 s board = ~108.6 s posted. Answers: L05 cut at 2.10 s (stray sound; L05-orig.wav kept, project copy updated);
  8c Seppo + Anja already standing at bike B, kit walk if the HK skins walk; shot 4 bag kick = Seppo's navy bag; shot 6 gavel keep.
- DESIGN-PEOPLE-HK.md done (Fable, 16:40 Berlin): director takes ALL 9 defaults (headK; all people kit skins except K1/K3/bare feet/
  hands/kiosk; sizes; pinks #f28a8e/#f7a99d; blue dots; knotted shoelace on SETS shoe prop; no lamp glow in 11; narrow bandage; K5 halo 2.6x).
  Kit builders running: (A) headK + 7 HK sets + reach-pocket/coat/lieInBed checks; (B) new moves ride+pillion, helmetOff, lieSide, lieProne.
- DESIGN-SETS-HK.md done (Opus helper, 16:45): new lib crime-bodom-sets3.mjs (old sets lib frozen), chunks B1-B9. Director takes all
  defaults (passers + far shore blur only; shot 16 tilt to Anja's eyes; judges standing; shot-26 camera kept; muted HK palette;
  people/sets split: killerOutline(pose,t), o.rim, sleeping bags = sets). B1 (lib + lights + sheet) running; B2-B9 after it.
- B2 shore done (bodom-s3-shore.mjs, sheet out/bodom/sets3/shore/shore-sheet.png). Director read: base OK but below HK richness. FIX LIST
  for the B5 hero round: sky bands too stepped (smooth to 12+ steps or a soft gradient under the ink); shot 12 needs a ground strip +
  trunk bases; low mist planes read as bright stripes on grass (lift/feather them); passer pine in 17 needs bark + ink texture;
  birch leaves too bright in GOLD/MORNING; grass patch steps; NIGHT moon low behind haze; SVG 1.8 MB/frame (watch render time).
- B3 tent done (bodom-s3-tent.mjs; out/bodom/sets3/tent/sheet-final.png): lamplit tent + lantern interior read warm (good). FIX for B5:
  frame-0 killer shadow reads as shards (use the old bodom-frame0 outline remap inv + at, big man's shadow over Maila, blade at 0.4 s);
  bulge bands too faint (lit vs hot ladder too close); LAMPLIT sitting shadows need people sit outlines (o.sil) from the people lib.
- B4 props done (bodom-s3-props.mjs; out/bodom/sets3/props/props-sheet.png; bikePoints contacts for kit ride). MARKS = no shoe on purpose
  (shot 19). FIX later: moss mat tilt over shoes (25), knot visible in EVIDENCE (29), binocular body + key tab rough, bike rods grey, shoes chunky.
- Kit A done (headK, HK_SETS, pocketAt, glove, coat bottom, sleepingBag; selftest all ok; strips out/kit/hk/). OPEN kit: kneel family fails
  on HK sets (needed: shot 33 kneel-up on hkKiller), turn-45/180 small speed overruns; crawl not needed. -> kit fix builder after kit B.
  Sound DONE: SOUND-PICKS.md + 16 new library sounds (commit 2ebc1d8), cards sent to Jonny for takes. People skins builder (teens) running.
- B8 2004 done (bodom-s3-2004.mjs; out/bodom/sets3/2004/sheet.png; lab/doorway/court read as HK rooms). FIX later: shot 6 gavel tiny
  + judge crowds table; 31 door shaft hidden behind Nils; light-pool rings blobby on lab walls.
- 17:07 Berlin Jonny: "all sounds are good" -> take 1 of every new sound unless the mix needs another; kantele/jouhikko trimmed in the mix.
- B7 rooms done (bodom-s3-rooms.mjs: hospital, kiosk, darkLake, flashPines; out/bodom/sets3/rooms/rooms-sheet.png). DIRECTOR FIX for the
  camera pass: 23 turn the camera so the window (light source) is in frame, clock optional; 24 flash: skipPine [0], K5 figure clear between
  two pines, red points read; 27 push in until the kiosk man's head+shoulders read ~250 px; lily pads/reeds as placed OK.
- Kit B done (ride, pillion, helmetOff, lieSide, lieProne; strips out/kit/hk-moves/strips). Kit fix builder running (kneel on HK sets for
  33, turn timing, prone head cap, binoc stop, helmetOff dur 1.2 s, selftest expected list).
- B9 shots done (bodom-s3-shots.mjs: CAMS 4-26 rest + fixed 23/24/27, shotFrame, PEOPLE swap place; out/bodom/sets3/shots/). FIX in the
  board/hero pass: 5 feet to ~420 px (camera closer); 9 frame the key + hand (tent may be off-frame, key must read); 10 two framer pines;
  22 police cars in frame from 0 s + denser chevron prints; 4 stronger arm shadows + bag kicks; 14 glove shape from the people lib (K3).
## BUILD STATE (hand-off, design thread 3 Dec 2026 16:15 Berlin) - the NEXT build thread starts from this block only

- Step: DESIGN DONE (one Fable check FIX 15 -> 6 fix rounds; look in /mnt/project-files/videos/old-cartoon/crime-bodom/design/*-v2.jpg).
  Jonny card 15:47 Berlin "Keep building, fresh thread". Look freeze: ask Jonny's OK on the v2 sheets in the first reply (no redesign after).
- NEXT, in order: (1) moves M1-M11 on a motion sheet (DESIGN-PEOPLE moves section; only proven moves on the board), (2) sound: library
  first (`node tools/sound/find.mjs --music --mood horror`: cl-strings, wl-creep, wl-hit, wl-relief, cl-swell, wl-dark, wl-sting fit),
  new only kantele motif + jouhikko scrape + missing sfx (engine/soundgen), sound cards for Jonny's ear, (3) SHOT-SPEC by part
  (helper per ~12 shots, from STORY.md shot lines + DESIGN-* + bodom-sets-sheet SHOTS cameras), (4) board tools/svg2d/scenes/bodom.mjs
  (contract = heist-rio NOTES "Board contract"), arm/hand/contact/cut/precheck, (5) Sol per part on Jonny's PC (RC; his story go covered
  Sol), same builder fixes, (6) draft = final at 1.05x, (7) Codex cover (no weapon on thumbnail), post pack, ledger + improvement loop.
- Voices DONE: out/bodom/vo/L01-L32.wav + .words.json (at x1.15), 109.2 s spoken; saved
  copy: /mnt/project-files/videos/old-cartoon/crime-bodom/vo/ -> cp into out/bodom/vo/ in a new container). S (Nils L21) = teo-ref.
- Libs: PEOPLE tools/svg2d/lib/crime-bodom-people.mjs (cast, K1-K6 killer pieces, lyingInBag, KNEEL_OUT, bikePH, proneFeet, rig/POSE);
  SETS tools/svg2d/lib/crime-bodom-sets.mjs (S1-S11, 9 light states, tent states + collapse, bikes, shoes, binocular mask, rooms);
  cameras per story shot: tools/svg2d/scenes/bodom-sets-sheet.mjs SHOTS (+ CAMLOG for departures); frame 0 composite:
  tools/svg2d/scenes/bodom-frame0.mjs. Sheets: bodom-people-sheet.mjs (BOSHEET=people|people-b|faces|killer|frame0|strip|motion|phone|feet|strips|poses).
  API: `node tools/svg2d/apiindex.mjs <lib>` then line ranges; never read a lib whole.
- OPEN design leftovers (fix only if they show at phone size): hospital bandage reads hood-like; K1 elbow moves 60 px not 150;
  K5 eye halos overlap; 3/4 heads turn only slightly; kit shoulder ticks; 23/24 window+cabinet on the back wall; 30 light off-frame.
- DESIGN DECISIONS (director, 3 Dec ~15:20 Berlin; win over both specs):
  D1 sleeping order from the LAKE-side wall: Maila, Nils, Seppo, Anja (couples together; Fable's order); the killer works at the
     lake-side wall (Opus's sun), so the blade comes in above Maila (STORY shot 1). Anja + Seppo may lie turned away in frame 0.
  D2 accepted exceptions to A1 sizes: shot 12 tent ~150 px (the plant must stay tiny), shot 33 blond man ~430 px in the mask (far is the point).
  D3 the killer is one tall heavy adult in a dark jacket + rubber boots in every piece, never Nils-like (fact care, Fable 7).
  D4 props (tent states, bikes, shoes, binoculars, blade sliver) are the SETS lib's; people lib keeps placeholders at spec size.
  D5 HERO IMAGES (Jonny 3 Dec 15:09 Berlin, via coordinator: "very strong images ... hooking and touching ... in the first 10
     seconds, then work them in before points the viewer could get bored"): these shots get loving detail FIRST, the strongest
     light and composition, and are judged on their own still before anything else: 1 shadow + blade over sleeping Maila;
     2 tent shaking in mist, birds burst; 3 flat tent, barefoot boy's fingers twitch; 6 bare feet -> old man's ankles (match cut);
     8 the gold lake opening up (beauty before the low at 14-23 s); 11 Maila asleep on his shoulder + the shoes; 12 dawn wide with
     the glint; 18 tent falls flat, mist rolls over; 21 the boy's chest moves (warm chord); 24 red-eyes figure in the pines;
     25 hand parts moss -> the shoes; 28 ripples close on the dark lake; 30 handcuffs on grey old Nils; 33 binocular POV.
- Lessons for this video: Sonnet builders hit the 120k cap after ~3 items of a 30 KB spec -> 3-4 items per builder; people needed the
  Opus senior builder (2 Sonnet rounds failed). Repo agent types load only after register_repo_root (first spawns used type "claude").
- Cost: design thread $42.5 at 16:15 Berlin (story thread $3.11). Target ~$75 total (~113 s posted); weekly limit at WARNING.

## STATE (story thread report, 3 Dec 2026 14:35 Berlin) - the build thread starts from this block + STORY.md only

- Step: STORY LOCKED (Jonny "good" 14:32 Berlin after reading the full story in chat; lock card closed on "Go, story and Sol").
- Next: build thread (Tiktik workflow, `docs/rules/playbook.md` sections 2-7): voices (lines.json, VoxCPM2, tempo 1.15) -> Fable 5.2 people/creature spec -> Opus sets/props/light spec -> ONE Fable check of combined sheets -> Sonnet builders -> sound library first (`tools/sound/find.mjs`) -> Sol per part (~15 shots) BEFORE the draft -> draft = final -> post pack + Codex cover (no weapon on thumbnail) + improvement loop.
- Sol: Jonny's go covers story + Sol (card option "Go, story and Sol"). PC Sol runs still need his visible OK if the PC safety refuses (see Banco Rio memory); ask once in a card naming Sol if it does.
- Cost so far: story thread $3.11 (session usage 13:33 UTC). Target $40 per posted minute (~$75 for ~113 s).

## Decisions (time Berlin, 3 Dec)
- 14:22 case: Lake Bodom (card; my star was Ratcliff Highway 1811 -> free for later, options file /mnt/project-files/videos/old-cartoon/crime-ratcliff/options-v1.md).
- 14:30 hook: Jonny "the hook is too unrelatable for the most people" (camping command) -> picked "You fall asleep next to your best friends. / Only you wake up. / That happened to Nils, at Lake Bodom." (L01-L03). Crime hooks need an act nearly everyone does.
- 14:32 story v1b locked as written: second hook L05-L06 (what the killer took put Nils on trial 44 years later = the shoes), ending E1 held-back witness (boys with binoculars at 6 a.m., blond man walks away; glint planted shot 12), last line "Nobody has ever found out who walked away." No YOU moment at the end.
- Music: Finnish night orchestra (low strings, kantele motif, jouhikko scrape for the killer's sign, timpani heartbeat, silence on the tent falling, one warm chord when Nils is found alive). Never synth or held drone. Sol writes the cue map.

## Files
- STORY.md (34 shots, picture/words/sound/T/? per shot, swipe table section 3, fact guard section 4) = /mnt/project-files/videos/old-cartoon/crime-bodom/story-v1b.md
- lines.json: 32 lines, 285 words, N narrator (reaper-ref) + S Nils one line (L21, ref TBD: hoarse 18-year-old). hookcheck PASS, ~113 s posted at 1.05x estimate.

## Open items for the build
- S voice ref for Nils (L21) not picked.
- Timeline after shot 6 shifts ~+0.5 s vs the table (real times come from voice files).
- Fact care (never break): no undressed/sexual detail of any victim; no drinking/fight theory; no blood on people, violence never shown (tent shakes, shadows, sound); Nils's arrest, acquittal and compensation always together; killer never shows a face (shadow, boots, gloves, far blond silhouette only).
- Look: SomeOnesCrime old hand-inked cel (character kit PR #465 where usable), rich detail, every shot moving, max hold 2.5 s; threat or its sign in every shot to 10 s.

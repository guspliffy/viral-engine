TASK H1 (Opus helper): the Jorōgumo shot spec, timing and slice plan, ready for Sonnet slice builders, written WHILE the
design wave builds the libs (contracts below; mark a call "(contract, check header)" where the header is not committed yet).
WHY: slice builders make no creative choice; every camera, staging, timing, acting and light decision for the 39 shots comes
from this spec. The last videos went over budget because specs left gaps that came back as fix rounds: name every contact
(hand on prop, feet on floor/rock/tatami, thread end on an ankle), every base v2 move, every shared helper call, every left-over.
DESIGN (locked by Jonny 11 Dec 19:08 Berlin: hook H1, ending E2, look OK): STORY.md (39 shots), lines.json (20 lines; voices
  in out/legend-jorogumo/vo/Lxx.wav + Lxx.words.json, durations at 1x: measure each with ffprobe), design/DESIGN.md (Fable:
  creature, false girl, people, moves per shot S/B/N, shared pieces), design/DESIGN-SETS.md (Opus: sets, views, props, MOODS;
  it counts STORY v1 shot numbers: map by beat), HANDOFF.md "Decisions" (key deviations fixed in code).
DIRECTOR DECISIONS (fixed): `diveGrab` is CUT: shot 5 = the father drops to one knee at the rock edge (stock kneel, fast) and
  grabs her wrist with reachTo; name it as a departure. `jikatabi` optional (boots plain). Act 3 = set bank kuchisake-home via
  legend-joro-home.mjs (adds views H-UP, H-HIGH, H-TABLE, H-FUTONS, H-CORNER, H-FATHER, H-GENKAN, futons, table, plan spots).
  Black eyes already on the ceiling face (28). Posted speed 1.08x; target ~86 s posted.
CONTRACTS being built now (one owner each; read the header if committed):
  - F1 tools/svg2d/lib/folklore/cast/jorogumo.mjs: JORO, drawJoro(st) {back, body, front} (face sweet|held|black, dim, hands
    spin|pull|pause|palms|strap, tilt, talk), joroFace, joroSpin(t, mode) {L, R, out}, joroRise / joroSink + bulge(t),
    joroHand(t, {at}), falseGirl(person, {eyes, smile, faceUp}).
  - F2 cast/jorogumo-legs.mjs: joroLeg, joroCeiling(t, {open, twangAt, cordX}), joroShadow(body, surface, {open, flex,
    project, lamp}), joroLegTip(t, {waterY}) {svg, ringAt}.
  - W1 tools/svg2d/lib/legend-joro-falls.mjs: PLAN, ANCHORS (girlHead, girlFoot, ankle, rockEdge, stump, stumpHole, gap,
    cliffShadow, axePlop, sandalFloat, riseAt, fatherBank, poleTip, chopBlock, path), VIEWS F-FRAME0 F-ANKLE F-FACE F-EDGE
    F-LOW F-GAP F-STUMP F-WIDE F-RISE F-BANK (F-SINK), anchor(view, name), pool(view, t, {dawn, threat, stumpGone}) {back,
    mid, front, light}, falls(view, t, mood), rings(list, t), waterLine(view, x0, x1, t), swell(...); legend-joro-look.mjs mood(threat, dawn).
  - H2 tools/svg2d/lib/legend-joro-home.mjs: joroHome(view, t, {futons, quilts, table, boards, corner, pendant, swing, + KH
    keys}) {back, paper, mid, front, light, at, cam, k}, anchors(view) (futon heads/feet F K G, table kneel spots, sandal step,
    darkCorner + polygon, wallSit, ceilingFace, ceilingCorner); act 3 look = legend-kuchi-look.mjs.
  - P3 tools/svg2d/lib/legend-joro-props.mjs + shelf joro-sandal / joro-axe / joro-pole: sandal float|strap|step|drag|onFoot,
    wet, drop; axe held|palms|lying|sliding|strike; pole.
  - T4 tools/svg2d/lib/legend-joro-thread.mjs: thread(pts, mode taut|slack|loops|creep|pluck|snap|tighten, t, o),
    ankleOf(person, pose, side), stumpLoops(...).
  - K1 stock presets girl-redskirt, girl-palenight, man-woodcutter (+ tenugui), stock/embrace.mjs embrace(F, K, t, {phase
    clutch|headUp|stroke|walk, yaw incl. overShoulder}); grandma preset granny-kappogi.
  - K2 stock/lie.mjs lieSide(A, t, {footIn, slide, sink, lids, pulse, wake, grabAt}), futonLie(A, t, {pillow, quilt, eyes,
    sitUp, wallSit, doze}), dragFeetFirst(A, t, {toward, speed, reverse, handsTo}).
  - base: folklore/talk.mjs makeTalk (every line's mouth from its words.json), folklore/light.mjs floorPool / bodyLight,
    stock/turn.mjs turnTo, stock/hold.mjs reachTo / holdProp / carry, stock/feet.mjs walkTo / onSurface, actions kneel, run,
    lookUp, strike, stand.
READ: docs/templates/SHOT-SPEC.md, docs/templates/BRIEF.md, docs/series/folklore-paper.md sections 3, 5, 6, 7; the working
  example storyboards/series/legend/silbon/SLICES.md + SHOT-SPEC-P1.md first 110 lines (format, the rules block, level of
  detail), storyboards/series/legend/silbon/board.mjs (board core to copy) + timing.json (format) + briefs/S-p1a.md (a slice
  brief) + briefs/M1-mix.md + storyboards/series/legend/kuchisake/kuchi-mix.mjs (the mix pattern); usage headers only (first
  ~60 lines) of the libs above that are committed, legend-kuchi-home.mjs, legend-kuchi-world.mjs, legend-kuchi-look.mjs,
  stock/presets.mjs, stock/ACTIONS.md. `node tools/sound/find.mjs <words>` for cues (library first: cl-koto, cl-bend,
  hs-shakuhachi, yo-end, yo-morning, cl-pulse, dr-strings, hs-low-strings, hs-biwa-scrape, dr-hair-hiss ...).
WRITE: storyboards/series/legend/jorogumo/timing.json, SLICES.md, SHOT-SPEC-P1.md (shots 1-17, the falls), SHOT-SPEC-P2.md
  (18-29), SHOT-SPEC-P3.md (30-39 + Departures), one brief per slice briefs/S-<slice>.md (short: the shared rules live in
  SLICES.md; each brief names its shots, its SHARED helpers (lib + export; never build a copy), its TARGET for a shot a key
  shows (I1 shot 1, I6 shot 14, I10 shot 28, I13 shot 38: layout in numbers), files, checks: `node tools/svg2d/slicecheck.mjs
  <board> --slice <id>` after each item), briefs/B0-board.md (board core + captions, copy Silbón's board core), and
  briefs/M1-mix.md (Japanese orchestra from 0.0 (koto, shakuhachi, taiko, low strings, biwa sting), never hum; the thread
  TWANG = a plucked koto string at 0.3 s, every thread move, and the last frame; the falls roar under act 1-2; the lines at
  their `at`; sounds the library lacks to be generated with engine/soundgen (falls roar, koto twang, thread creak/groan,
  tatami drag); copy kuchi-mix.mjs). Never HANDOFF.md, never code.
RULES for the spec: posted ~84-88 s (1x board ~91-95 s; posted = 1x / 1.08); first 10 s posted: no framing held over 2.4 s,
  frame 0 moving by 0.3 s, I1-I3 inside 10 s; danger visible in every shot (T column); every line through talk.mjs; light pools
  under people (light.mjs), faces never under a pool ring; 3/4 turns via turnTo; every prop in a hand via holdProp / reachTo;
  walks via walkTo (no gliding); the water always moves (every falls shot calls falls() + rings); no writing anywhere; no gore;
  no voice line cut off; captions per the paper. Slices of 3-5 shots (about 9-10 slices for 39 shots: fewer, fuller slices),
  grouped so a slice uses one set; p1a (shots 1-3 or 1-4) builds first. Each shot row: view + push, t0-t1, who (preset /
  creature) at which anchor with k, action + move per beat in frames, props and their hand, thread calls (mode, pts from which
  anchor/limb), light state, the line and its `at`, the check that proves it, design left-overs and how they are hidden.
COMMIT: git add <your files>; git commit -m "jorogumo: shot spec" -- <your files>; never push. Shared checkout.
DONE WHEN: all files written and committed; timing.json END and posted length printed; every shot names a view from the
  contracts. Report: STATUS / FILES / posted length / open questions for the director (max 5) / LEARNED, <= 150 words.

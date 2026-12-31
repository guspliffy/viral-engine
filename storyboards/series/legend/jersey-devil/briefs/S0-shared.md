TASK S0: the shared pieces before any slice: the jdRoom frame composer, JD-BED re-framed, and ONE proof board proof/shared.mjs that proves S0-S3, S6, S7, S9 over their whole range.
stage: design
WHY: cost analysis 11 Dec: pieces 2+ slices use are built ONCE and proven before shots (El Silbón's 7 slices each built a hammock and both
sitters floated). Every slice will call jdRoom() and the stock people; nothing here may need a second fix later.
DESIGN: storyboards/series/legend/jersey-devil/SLICES.md section "Shared pieces" rows S0, S1, S2, S3, S6, S7, S9 (the API + the range to pass),
  SHOT-SPEC-P1.md (the per-shot table of views + framings + overs it names), timing.json `sets` (every set state by board time).
DIRECTOR: (1) JD-BED re-framed: the K4b frame is incoherent (bed a floating box top-left, a long plank across the floor, tiny fire).
  New JD-BED = the JD-WINDOW direction pulled back: window in the top third, the bed with its quilt 60-75 % of the frame width, the
  girl kneeling on its E end (plan (440,352,36)) holding the bundle out, Mother's head on the pillow at the W end under the window, the
  S wall on the FIRE side (final right = raw left) free and lit warm for the shadow, herb bunches on the beam at the top (not giant
  blobs: none closer than 120 cm to the camera), nothing in the foreground over 15 % of the frame. The hearth need not be in frame:
  its light comes in as the warm painted bands. Check it at final (mirrored) px against design/ref/key-I1.small.jpg once.
  (2) K5's embers read as orange dots: make the ember bed a continuous glowing bed (flat shapes, 2-3 bands, a few brighter coals).
READ: SLICES.md (Shared pieces + Board core sections); tools/svg2d/lib/folklore/sets/bank/rawhead.mjs (grep -n + <= 60-line slices; the
  hook refuses whole reads); sets/parts/hearth.mjs + door.mjs + storm.mjs usage headers (first 40 lines); stock/README.md + ACTIONS.md
  (Jersey Devil lines); storyboards/series/legend/FINDINGS-legend.md (read it: the K2-K5 learned lines).
WRITE FIRST: your first own write within ~10 tool calls.
OWN: tools/svg2d/lib/folklore/sets/parts/jd-room.mjs (NEW: jdRoom(view, t, { over, p, seed, ...state }) -> { cam, back, floor, bedBack,
  mid, cover, over, front, tail, hearth, door, light } per SLICES S0; reads timing.json sets at board time t when the caller passes `sets`);
  tools/svg2d/lib/folklore/sets/bank/rawhead.mjs (the JD-BED camera, the split into layers if jdRoom needs it, old 12 views byte-identical);
  tools/svg2d/lib/folklore/sets/parts/hearth.mjs (the ember bed only); storyboards/series/legend/jersey-devil/proof/shared.mjs (NEW board
  with a TIMELINE). Never README.md, never the legend-rawhead-*.mjs video libs, never the creature (Fable's).
COMMIT: git add <own>; git commit -m "wip S0 shared" -- <own>; never push (shared checkout: a Fable builder and a mix builder commit too).
PROOF BOARD proof/shared.mjs (12 fps): every JD view through jdRoom at each of its shots' t0 and t1 with the set states of timing.json;
  the hearth states fire .25 -> .85, flare, embers, wet (steam over 0-23 s), ashBurst; the door bar 0/.25/.5 + bounce + jump, shoe slip /
  swing / off, bow, gapLight; flash 3 f, shutter 0 -> 1, slat; stool hearth/door; the two presets (girl-linen, mother-mobcap) in every view
  + action pair SHOT-SPEC-P1's per-shot list names (moving limbs only at girl k <= 130, Mother k <= 140; still poses above) with
  bodyLight + floorPool (S9), each action run into the action that follows it in the story; people placed between bedBack and cover in bed.
DONE WHEN:
- node tools/svg2d/limbgate.mjs proof/shared.mjs ; node tools/svg2d/headcheck.mjs proof/shared.mjs --fps 12 ; contactcheck -> 0, or each
  finding written as an `intended` line with its reason in proof/shared.limb-warns.txt (only true intent: a real fault is fixed in the helper).
- mean luminance >= 22 % every sample (25-40 % in shots 1-5); print min.
- sheets (long edge <= 1200; MIRRORED like the board) /mnt/project-files/videos/folklore-legend/jersey-devil/sheets/shared-views.jpg (every view
  with its people at one t) and shared-states.jpg (hearth, door, storm strips) + JD-BED beside key-I1; you looked once and fixed what read wrong.
- parity.mjs -> all SAME.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words, + the jdRoom CONTRACT line for slice briefs.

# NOTES: legend-erlking

## STATE (part 3 thread "Finish Erlking folklore video", 3 Dec ~20:00 Berlin; read THIS first)
- Spec: SHOT-SPEC.md (header 1-198 + part 1, cfa0463); parts 2/3 -> SHOT-SPEC-P2.md / -P3.md (helpers). DUR 105.89 s 1x = 100.85 s posted.
- Board split: erl.mjs (core, kit K, ERL_PART filter) + erl-p1/p2/p3.mjs + erl-mix.mjs; recipes engine/soundgen/recipes-erlking.json.
- Lib fixes r1 (363c73d): puppet FIX 1/3/5 + headTurn, sets FIX 2. DIRECTOR DECISIONS: (D1) `afterFan: [-35,-50,-65]` ON
  for every king-over-rider shot (ribbons cross the hind legs); (D2) FIX 1 left: robe 39 % off the left edge and the reach
  tip at the hood's left edge = intended (king too big for the frame; fingers at the hood edge); (D3) flip HAVE.headTurn
  + HAVE.kingLayers in the part-1 fix round. Sheets: project files design/restyle/fixlibs1-*.jpg.
- SOL GO: Jonny tapped "Go Sol part checks (3 parts)" 3 Dec 20:19 Berlin (card cmsg_01YCKTvBCTSRKePBnonvhTQZ26tkKDm8ZCuiJqC9Dt7nDw); pass it as the RC message_id for every part check.
- Fix on test (ledger): board framecheck gate + THREAT SIGN line in the shot spec (count shots w/o threat in first 10 s).

## STATE (restyle thread "Restyle and finish Erlking video", 3 Dec ~19:50 Berlin; the next thread reads THIS block)
- Phase: DESIGN almost done -> next: shot spec by part (helper) -> board (builder) -> Sol per part -> draft = final.
- Look: folklore painterly (Lechuza/NM), look module tools/svg2d/lib/legend-erlking-look.mjs (LK.M by mood(threat)).
  Sets + mother + riders restyled; sets at bar (Jonny). Combined sheets v3 (0bdaff0): /home/user/erlking-look/combined/
  (copy: project files videos/folklore-legend/erlking/design/restyle/combined-sheet-v3.jpg). Known: frame 0 crowded on
  the left (king body off-edge, near trunk crosses the hand at t>=2 s, no ribbons in front of the hind legs), gift cell
  too dark (nb 54 %), neck tube a beige plank next to the lilac face.
- KING = TRACED SOL PUPPET (Jonny picked 3 Dec 18:10): Sol painted parts on green in our style -> traced by
  tools/svg2d/trace-parts.py -> assets/svg2d/erlking/ (41 SVG) -> tools/svg2d/lib/legend-erlking-puppet.mjs (EKP.king:
  view 34/front/side, 8 heads, arm reach/hang, 6 hands, neck hook, ribbon fan; always moving; mood tint, moon rim,
  grain, fog band). Route: king(..., look:'trace'). Jonny rule 18:48: traced art never looks imported, never still.
- Targets: Sol round 3 in our style, project files design/erlking-style-{1-king,2-faces,3-frame0,4-gift}.jpg; spec
  FABLE-SOL-FIT.md (37 items; the code-king items are superseded by the puppet).
- Daughters + flower + gift hand: code (legend-erlking-daughters.mjs, EP.giftHand). Jonny 19:19 Berlin: KEEP the
  code daughters (not traced). Next thread: start at the shot spec by part.
- PC hand-off: folder tools often don't come back after an RC session; Jonny can drop PNGs into the thread. A leftover
  unpushed clone D:\viral engine\codex-image-trial\tmp-sol-parts-wt can be deleted.
- Rule PR #474 (monster = shadow or Sol design; Sol paints in OUR style) waits "add them", docs green.

## STATE (build thread report, 3 Dec ~16:05 Berlin; the next build thread reads this)
- Phase: DESIGN, restyle pending. Jonny 3 Dec 15:58 Berlin: folklore goes back to the La Lechuza / Night Marchers look,
  "designed from a human, a bit more paintery and artistic", "is there a way to implement this into the current myth
  video already?" -> rule PR #472 (design-guide "The folklore look" + playbook line; waits "add them") and a decision card
  in the build thread: (1*) restyle now, Opus draws frame 0 + king + forest from the old code, Sonnet extends (+~$30);
  (2) Sonnet only (+$15); (3) Erlking as is. PICKED 1: Jonny 16:03 Berlin "then go" (after asking why it costs
  more: ~$10 rework of today's libs, ~$15 Opus look-setting pieces, ~$5 Sonnet carry-over; future videos ~$10 Opus share).
  PR #472 still waits "add them" (docs check green). Restyle = an Opus builder (builder agent, model opus) for the
  look-setting pieces: MOODS/mood/grade/lightBlobs on the sets, frame 0, the king, the forest; then Sonnet builders.
- Story: STORY-v4.md LOCKED (58 framings, image ladder I1-I10). lines.json v4 (L18/L23 tone text changed for re-reads;
  say map L18 "Lukas."). Voices DONE: out/legend-erlking/vo/L01-L29.wav + .words.json (VoxCPM2 x1.15; read.log, read2.log;
  sum 1x 90.3 s, ~107 s posted with gaps + silent beats; voicecut PASS; L18 last 90 ms breath tail faded). NOT in git
  (out/ is ignored): copy to project files before the container goes.
- Specs: DESIGN-SETS.md (Opus, 6 sets, 9 light states, effects, SHOT MAP 58 rows lines 180-250, MISSING 250-264;
  defaults: shot 1 riders+king ~40-46 % height, shot 31 king = mist column in a still water disc, hat gone from 47,
  dog unseen). DESIGN-PEOPLE.md + section 10 v4 addendum (Fable; Lukas dies eyes OPEN, 15 poses, rigs 10.3).
- Libs so far (current look, BELOW the new bar): legend-erlking-sets.mjs ES (154b556, FIX-SETS-1 done: crooked alders,
  curling fog, rose sky steps; only P-FOREST plate has new alders), legend-erlking-people.mjs EP (kit skins, ab697ba,
  stiff), legend-erlking-king.mjs EK (d233b94, king only, crude: box torso, tube train; daughters + flower NOT built),
  legend-erlking-horse.mjs EH (8ab0006: 10 gaits, seat/horn/hook/bit anchors, contactcheck 5 intended; OPEN: front + 3/4-front views weak, slide hind slip, mane spiky, legs angular, EP needs anchors().gripL for the reins). Sheets: project files videos/folklore-legend/erlking/design/.
- If the restyle is picked: people = legend.mjs construction (woman/kid/keeper base), drop the kit skins; sets get a
  MOODS table + mood(threat) + grade + lightBlobs from legend-mexico.mjs and painterly marks; king to the Lechuza owl's
  detail (lechuza() in legend-mexico.mjs is the bar); layouts, cameras and the shot map stay.
- Next after design: combined sheets (frame 0, held moment I10, cast in sets) -> ONE Fable check (against the Lechuza and
  NM ref sheets) -> shot spec by part -> board -> Sol per part (Jonny's PC is linked to the build thread) -> draft = final
  -> post pack (#folklore #animation #erlking) + improvement loop.
- Cost: build thread $19.8 at 16:00 Berlin (context 217k: hand off to a fresh build thread now). Story thread $16.1.

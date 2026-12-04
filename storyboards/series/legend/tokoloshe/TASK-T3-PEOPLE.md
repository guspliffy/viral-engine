# TASK T3: the girl and gogo (builder, Sonnet): PORT of the approved people rig
SPLIT after round 1 hit the context cap while reading: T3a = items 1, 2 and the sheet part of 5 (turn + girl bed poses); T3b = items 3, 4, 5.
T3a/T3b: do NOT read the whole adze-people lib into context: `cp` it to the new file, then edit it in place with sed/Edit
(rename AP->TP, id prefix tp, import legend-tokoloshe-look.mjs; boy/sister/mother -> girl/gogo; M.rimAmber->M.amberRim,
M.backEdge->M.wallMoon; eye whites girlDots, lips mix girlStitch; girl head = boyHead cropped-hair code, gogo head = motherHead
doek code with indigo dot rings; drop toneSvg and the FEED/GLOW rim states, rim = moonCut or amberRim by light state).
Add: free leg directions (thighDir, shinDir, footDir, soleDir) so a shin hangs off a bed; arm `aim [screen deg, reach]`; `flip`.
Broom = DESIGN-SETS: 110 u handle + 35 u bristles. Gogo stooped 152 u.
Owns ONLY: tools/svg2d/lib/legend-tokoloshe-people.mjs (TP, new) + storyboards/series/legend/tokoloshe/people-sheets.mjs (new).
Read: NOTES.md STATE, DESIGN-PEOPLE.md (all: the spec), ref/tokoloshe-look-2-frame0-r2.jpg + -4-gogo-bed-r2.jpg (how Sol painted them),
tools/svg2d/lib/legend-adze-people.mjs (the rig to PORT: same construction, limbs.mjs arms/hands, contacts.mjs grips), docs/rules/
characters-grips.md only when a grip needs it. NO kit skins (forbidden for folklore). Colours: LK.M people keys only
(import * as LK from "./legend-tokoloshe-look.mjs").
API: TP.girl(pose, opts) / TP.gogo(pose, opts) -> SVG group at (x, y, scale px/u, facing, look, t), same as the adze rig.

1. DO: port the rig; the girl (~10, 138 u, 1:5, cream nightdress, indigo dot pocket, cropped hair) and gogo (158 u stooped to 152,
   indigo dot doek, rose nightdress) per DESIGN-PEOPLE.md; turn sheet (front, 3/4, side, back) for both.
2. DO girl lying/bed poses: asleep foot hanging off the edge (1, 7), foot pulls up (2), tossing + fanning (5), eyes open foot jerk (11),
   sitting up whisper (12), turning the lamp wick up + flinging the blanket (13), turning to the dent (14), kicking/shoving (15).
3. DO girl action poses: crouched sliding a brick out + wedging the window, smile (6), leaning off the bed snatching the stone (18),
   leap across the gap (19), eyes from fist to window (23), holding the stone up (27), throwing (28), yank brick / slam shutter / shove
   the brick back (30), face that understands (34), bare feet standing (33).
4. DO gogo poses: asleep (5, 12), jolts awake (16), arms open catching the girl (19), holding the girl + speaking (20-21), hand slipping
   over the bed edge (24), LIMP (26: greyer + one slow breath, head drops), gasps awake + hug (31), sweeping with a long broom under the
   bed and dragging (32-33). Pair poses: girl in gogo's arms (20), girl shaking gogo (26), hug (31).
5. DO: people-sheets.mjs renders out/legend-tokoloshe/sheets/people-turn.png + people-poses.png (labelled by shot); run
   node tools/svg2d/armcheck.mjs on the sheet lib per tools/svg2d/API.md; commit your two files ("Tokoloshe T3: people port").
   DONE WHEN: every pose on the sheet, armcheck 0 FAIL, hands simple and big enough (handcheck clean).
DON'T TOUCH: other libs. No creature. Care: a normal loving family, no mockery. Deterministic. Report under 20 lines.

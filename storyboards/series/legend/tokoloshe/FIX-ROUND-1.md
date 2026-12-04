# Fix round 1 (part 5): the Fable check items, three builders at once, one owner per file
Source: FABLE-CHECK.md (numbered items, read the ones you own in full). Look only at half-size previews (`node tools/preview.mjs <png> --scale 0.5`);
refs in ref/*-r2.jpg + look-5 at --scale 0.35. Never read a lib whole (grep -n + sed -n). Commit after each item with `git add <your files>` only
(three builders share this clone: never -A / -a / reset / stash / checkout); push git -c push.negotiate=true push origin legend-tokoloshe
(on reject: git pull --rebase origin legend-tokoloshe, then push). Report under 10 lines to the director.

## F1 creature (Opus, Jonny's 15:02 pick) - owns tools/svg2d/lib/legend-tokoloshe-creature.mjs + creature-sheets.mjs
Items 1 (hero: re-pose as look-3, 25-30 deg off front, never dead-front standing; size by WIDTH 900-980 px, mouth >= 200 px; the turn
"front" cell gets the same low hunched read), 5 (belly 8-10 u off floor, joints out, feet 12 u flat webs), 9 (poses 19 + 3/20 axis 35-45 deg
up to the bed edge, a spread hand at the edge), then 4 (arm0 web 60 % of finger length, colours as listed, 3 drips) and 10 (flank patch 9x5 u
with 3 rib lines, no two dark holes). Keep the current long snout (Fable: it kills the face read). Stop at 140k with a report anyway.

## F2 people (Sonnet) - owns tools/svg2d/lib/legend-tokoloshe-people.mjs + people-sheets.mjs
Items 6 (asleep_foot / fan / snatch: curl spine 20-25, hip 55, knee 80, nothing through the mattress; snatch = head up 20, eyes open, arm
straight), 7 (pairs: knees or seat on the mattress line, catch torso 30-40 deg, gogo asleep hand on chest), 8 (in DARK/MOON light limbs keep the
skin fill, rim 1 u; shin 6-7 u, forearm 5 u). Re-render: SHEET=poses and SHEET=gogo via tools/svg2d/render.mjs (header of people-sheets.mjs).

## F3 sets + combined (Sonnet) - owns tools/svg2d/lib/legend-tokoloshe-sets.mjs, -sets-gogo.mjs, -sets-morning.mjs, combined-sheets.mjs
Items 2 (moon shafts <= 12 %, soft edges, behind people + creature, every view that draws one), 3 (frame 0 placement in combined hFrame0: head
whole at (900,680) ~250 px, shin vertical over the SIDE rail x 480-540, sole y 1250-1290, arm0 claw tips 30-60 px under the toes same x, nothing
under the hem; girl pose stays asleep_foot curl 1 from the people lib, you place it), 11 (NEST: runoff 4 px at 40 % or drops; reeds fuller and
richer; stone ~45 % of width as look-5; feet + broom to that scale), 12 (GOGO DARK combined cell: creature body >= 520 px, jaw gap >= 180 px; the
head light is the creature's job, just place it big). Sets sheets must still PASS luminance. Re-run combined-sheets.mjs LAST (after F1/F2 pushes
if they landed; it is fine to re-run once more at the end).

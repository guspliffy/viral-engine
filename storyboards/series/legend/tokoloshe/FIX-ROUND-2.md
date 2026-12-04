# Fix round 2 (part 6 director, 4 Dec 2026): the items still open from FIX-ROUND-1 + FABLE-CHECK.md. One owner per file.
Context rules (every builder): read only the items you own in FABLE-CHECK.md / FIX-ROUND-1.md and your NOTES bullet in "STATE part 5".
Never read a lib whole (grep -n + sed -n). Look only at half-size previews (`node tools/preview.mjs <png> --scale 0.5`); refs
ref/*-r2.jpg + look-5 at --scale 0.35. Several builders share this clone: commit with `git add <your files>` only (never -A / -a /
reset / stash / checkout; on index.lock retry once); push `git -c push.negotiate=true push origin legend-tokoloshe`
(on reject: `git pull --rebase origin legend-tokoloshe`, then push). Append ONE bullet "R2-<id> ..." at the top of NOTES.md
"STATE part 6" (create the heading above "STATE part 5" if missing; pull right before you edit NOTES). Stop at 140k with a report anyway.
Report to the director under 10 lines.

## R2-P people (Sonnet) - owns tools/svg2d/lib/legend-tokoloshe-people.mjs + people-sheets.mjs
P1 FIRST, commit + push it within ~15 min (R2-S waits on it): asleep_foot (curl 1, FRAME0 use) R = hanging leg: thigh curled toward
  the head (hip 55, knee 80) so the shin hangs STRAIGHT DOWN under the knee, foot relaxed, toes down. Today the thigh points straight
  at the feet, so with the head at (900,680) the ankle lands at x 82 and the sole at y 1179 (target: shin x 480-540, sole y 1250-1290
  at u 9.3). Print the hip, knee, ankle and toe page points for the FRAME0 placement (x/y/u/flip from combined-sheets hFrame0) in your
  commit message so R2-S can place it.
P2 FIX-ROUND-1 item 7 rest: catch/hold/hug girl shin + foot ~7 u below the mattress line -> raise hip 128 -> 140 (or move the lap
  point) so knees / seat sit ON the mattress line; gogo `catch` hands aim at the girl (px like `hold`); gogo `asleep` hand on chest.
P3 item 8: in DARK / MOON light limbs keep the skin fill, rim 1 u; shin 6-7 u, forearm 5 u (rimSvg / limbPts / tube).
Re-render SHEET=poses and SHEET=gogo (people-sheets.mjs header). armcheck + handcheck: 0 FAIL.

## R2-S sets + combined (Sonnet) - owns tools/svg2d/lib/legend-tokoloshe-sets*.mjs + combined-sheets.mjs
S12 FIRST: FIX-ROUND-1 item 12, the GOGO DARK combined cell (shots 25-27): creature body >= 520 px, jaw gap >= 180 px, ON gogo's bed
  over her (side crouch, the gogo-bed hero as Sol look-4, ref/*look-4*), gogo readable under the blanket (face + shoulder lit by the
  lamp pool, L >= 22 %). Today the creature is a k 4.4 dark blob at x 300 and gogo is not readable.
S3 ONLY when the director messages you "S3 go" (after the R2-P P1 commit lands; until then report S12 and stop): FIX-ROUND-1 item 3,
  frame 0 in hFrame0: head whole at (900,680) ~250 px, shin vertical over the SIDE rail x 480-540, sole y 1250-1290, arm0 claw tips
  30-60 px under the toes at the same x, nothing under the hem. The board copies hFrame0.
Re-run combined-sheets.mjs LAST; sets sheets must still PASS luminance.

## R2-C creature (Sonnet; Jonny's Opus pick covered the rebuild, these two are small and fully specified) - owns
## tools/svg2d/lib/legend-tokoloshe-creature.mjs + creature-sheets.mjs
C4 FABLE item 4: arm0 (frame-0 arm) web between the fingers = 60 % of finger length, colours as FABLE-CHECK item 4 lists BUT as mixes
  of existing LK.M keys (ruling: no new hex, T4 rule), 3 drips off the claws.
C10 FABLE item 10: flank rotted patch 9 x 5 u with 3 rib lines across it; drop the 4 dark holes.
Keep the long snout (Fable). Re-render the creature sheets + combined-sheets.mjs ONLY=hero,frame0 (read its header); armcheck 0 FAIL.

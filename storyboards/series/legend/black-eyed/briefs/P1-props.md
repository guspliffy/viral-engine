TASK P1: BREATH, the red patchwork BLANKET in all its states, and the wall TELEPHONE: three shared helpers + shelf entries.
stage: design
WHY: breath is the sign of the film: June and Sam steam in the cold, the two never do; one cloud instead of two in the closet is the scare. The
red blanket is what June gives away and what the thing beside her wears at the end. The dead phone rings with Mom's voice.
TARGET (look once): C/design/ref/key-I1.small.jpg (breath, but make it whiter and bigger), key-I5.small.jpg (blanket round the girl), key-I4.small.jpg (blanket from behind, phone + cord), key-I9.try2.small.jpg (blanket in stripes).
DESIGN: C/design/DESIGN.md sections 2, 5, 7; C/STORY.md rows 3-5, 7-8, 14-26, 34-36; C/HANDOFF.md must-hold 4, 7, 10. READ: C/briefs/COMMON.md; legend-bek-look.mjs (whole); legend-bek-world.mjs
lines 1-50; tools/svg2d/lib/folklore/props/index.mjs (whole); tools/svg2d/lib/folklore/stock/hold.mjs lines 1-50; stock/README.md via grep. More as slices.
OWN: tools/svg2d/lib/legend-bek-props.mjs, legend-bek-props-proof.mjs, C/proof/shared-props.mjs; append-only entries bek-blanket, bek-phone in folklore/props/index.mjs.
BUILD:
- `breath(mouth [x, y], dir deg, k, t, { seed, period 80 f, strength 1, start, hold })` -> svg: a hand-cut cloud (3-4 lobes, LB.E.breath with a breathS shade and a thin line, never a blur) that leaves the mouth, grows, curls up and thins
  out in ~50 f; at strength 1 and k 380 it is 200 px+ wide by its 12th frame; readable white over blue AND over gold. `breathBig` = the one slow cloud of shot 34 that rises through moon stripes (stripe light
  hits it). `breathLog()` = which owners breathed this frame, so a check can prove the two children never do.
- `blanket(state, a, t, o)` -> { back, front, at }: 7 x 9 patches red / cream / ochre with stitched leaf and star motifs, fringe-free bound edge, thick folds, cloth lag. a = body points in px (shoulders L/R, neck, hem, hands, lap, k, yaw):
  documented so stock people (from their logs / solve) and the coded girl (`pts` of cast/black-eyed.mjs) both fit; give `ptsOf(person, pose, at)` for stock people.
  states: "cape" (round Sam's shoulders 5-15, held shut at the chest, trails a little on the floor, all yaws + walking) | "bundle" (June pushes it through the gap at arm's length, 15) | "fall" (drops, 10 f) | "heap" (on the snow, 15-18) | "wrap" (u 0..1: June lays
  it round the sitting girl, 19) | "worn" (standing girl, closed in front, one hand free, 20 and 29-36, all yaws).
  Colours follow LB moods; in dark it still reads red.
- `phone(view points, t, o)`: cream wall telephone with a dial (dots, no numerals) or push buttons (blank), coiled cord as a true spring curve between two points; o.receiver "hung" | { hand: grip point, ang } | "dangle"; o.ring 0..1 the receiver shakes on its
  hook (22). In hand via holdProp (hold(k)); big close-up version for 26 (receiver k ~700 px wide with holes).
DONE WHEN: sheet props.jpg (breath 8 frames over gold and over blue at k 60 / 140 / 380; blanket every state at 3 yaws on stock ghosts; phone 4 states + close-up) looked at once beside the pictures; C/proof/shared-props.mjs plays all states at 12 fps, each into the
next in story order; limbgate + headcheck 0; props/sheet.mjs draws the new entries.
OUT OF SCOPE: frost (M1 in cast/black-eyed.mjs), door chain (S2), people and their moves (K2, K3 come next and use your anchors), sets.

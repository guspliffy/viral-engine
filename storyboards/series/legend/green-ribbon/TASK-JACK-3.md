# Jack, the whole man: two small jobs, each a fresh conversation (after the head is accepted)
Start from the accepted head `tools/svg2d/lib/legend-gr-jack2.mjs`; change in it only this list of leftovers: the bare brown patch on the crown (seen from above and as a strip from the side), the small brown triangle at the parting, the curled lump above the forehead in profile, the see-through half circles beside the neck from behind, the tiny dark specks above the eyes. Face, colours, hair from the front stay exactly as they are. Neck and collar now belong to the body: a real folded shirt collar, also from behind. Read: `tools/svg2d/lib/folklore/base/README.md`, the Jack column of the state table in SHOT-SPEC.md, `tools/svg2d/lib/legend-bn-people.mjs` (head of the file: how a head of ours sits on a movement base body).
Same rules as before: picture, match.mjs, look, correct.
## B1. Body: OWN `tools/svg2d/lib/legend-gr-jack-body.mjs`, `legend-gr-jack-body-proof.mjs`
A person of the movement base, `fine: true`, with this head: cream shirt, sleeves rolled to the elbow, brown trousers, dark brown shoes, ONE ring on the left hand. Second set of clothes: black suit, soaked, for the road. Simple hands: one shape, a thumb, 3 or 4 short soft fingers, no nails.
Poses: sitting back asleep in an armchair (painting: k1-first-v2) · at a table · standing · kneeling · sitting on the floor against a chair (k9-last) · lying in a lap (k8-road-v2).
The head takes its colours from another film's look file. Give head and body ONE set of colour constants for each mood of this film (tv, morning, dinner, road), warm skin in all of them, so that he belongs into every scene.
Log arms, legs and head as real ones (no `creature`, no `hidden`). headcheck, armcheck, handcheck, legcheck must report nothing.
## B2. Tie and slipping head: OWN `tools/svg2d/lib/legend-gr-jack-tie.mjs`
- Tie: matt dark green cloth, `tight` 0..1, `torn` 0..1 (single threads part and curl), a knot that hands can hold. It returns the points for four different hands.
- `slip` 0..1: the head slides off to HIS left and at 1 lies on his left shoulder on its cheek, like a thing that has been put down, no longer on the neck. Between collar and head a gap, black inside, thin dark red edge; the tie runs through the gap. The neck never gets longer. The face stays alive: every expression works in that place.
- In shots 27 to 34 `slip` moves by small amounts, so it must run smoothly with no jump at any value.
Proof: slip 0, .2, .4, .6, .8, 1 from the front and three quarters; torn 0, .6, .85, .95; strip of 12 pictures of one slip.
Finished when the poses with a painting reach colour under 12 and detail near 80 %, and no view has a gap, a second edge or a floating piece.

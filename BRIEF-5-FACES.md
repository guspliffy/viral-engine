# Nell: her six faces

Nell is finished in this folder and is in the film, with one face: tender. In the rest of the film the camera is close to her head most of the time, and she pleads, is afraid, weeps, forgives him and dies. This job gives her those faces. Skull, hair, colours and line stay as they are; the tender face must look exactly as before. 1080 x 1920, seen on a phone.

Read `nell-face.mjs`, `nell-head.mjs`, the part of `nell-hair.mjs` you need for `hairOver`, and in `nell.mjs`, `nell-rig.mjs`, `nell-arms.mjs` only what the two new hand poses need.

## New in the interface (for `nellHead(o)` and inside `head` of `nell(o)`, which hands everything on)
- `face`: `"tender"` (default) | `"plead"` | `"fear"` | `"cry"` | `"tired"` | `"dead"`, or `{ from, to, mouth: 0..1, eyes: 0..1 }`: mouth and eyes (with lids, brows, wetness) go from one face to the other separately, without a jump. Make every face a set of numbers for the same shapes, so that any two can be mixed.
- `lids` 0..1: closes the eyes on top of the face, 1 = shut, lashes as one dark curved line. For blinks and for eyelids that sink.
- `tear: { eye: "L" | "R", run: 0..1 }`: one tear from the inner or lower corner. It runs straight down ON THE SCREEN, whatever the head does: with her head tilted 38 degrees it crosses the nose. It follows the form, stays on the skin, ends as a drop.
- `hairOver` 0..1, head on the floor: locks lying over the face. .94 = only a bit of chin and cheek is seen, .55 = one eye, .2 = both eyes free. Locks slide aside one after the other, none jumps.
- The hand under a tilted head: she tilts to either side (roll -38 to 38), `"cheek"` works on both sides with the hand of that side. Her elbow is bent sharply and hangs below the hand, close to the chest, not out to the side.
- `talk` works with every face.
- hand poses for `nell`: `"clasp"` (loose fist beside the other one, fingers at the ribbon) and `"cheek"` (open hand carries the cheek: palm under the jaw, three or four fingers up to the cheekbone, drawn over the face).

## The faces, measured in the paintings (`ref/face-*.jpg`), in parts of k = crown to chin
Eyes sit where they are now, .42 k apart, middle .47 k below the crown. The white of the eye is .26 k wide.
| | brows | upper lid | iris | wetness | mouth |
|---|---|---|---|---|---|
| **plead** | inner ends .10 k higher than the outer ends, short, thin | wide open, eye .14 k high | .11 k, pupil small, one large highlight and a small one | a clear band .035 k thick on the whole lower lid, bright edge, overflowing at the outer corner | .16 k wide, corners a little down, open .03 k, upper teeth as one light line |
| **fear** | like plead, steeper, drawn together | wide open, white all round the iris, eye .17 k high | .09 k, pupil a point | none | .13 k wide, open .07 k as a small dark oval, teeth above |
| **cry** | inner ends .12 k higher | open, lower lid pushed up a little | .10 k, pupil a point | band as in plead in both eyes, plus the tear | .19 k wide, closed, one wavy line, corners down, lower lip trembling |
| **tired** | flat and soft, inner ends .02 k higher | hangs over the upper third of the iris, eye .09 k high | .10 k | none | .17 k wide, closed, corners .02 k up: a tiny smile |
| **dead** | flat, relaxed | open as in tender, no tension | .10 k, looks straight ahead and at nothing, pupil a point, NO highlight, iris a little greyer | none | .09 k wide, open .02 k, slack |

- **side** (`ref/face-side.jpg`), exactly from the side, tender: one clean line from forehead over a small straight nose, lips, chin; one eye, half as wide as from the front, iris at its front edge; the ear free at .55 k behind the nose, two thin locks in front of it, all other hair behind; bow in front of the neck. Compare it with your side view of today and correct that.
- **One old fault in the hair:** when the head rolls past 65 degrees to either side (see roll -75), the front lock over the brow is cut off in a straight line. It should slide behind the temple with a round edge.
- The sockets stay violet in every face. No red eyes, no lines like a mask, nothing cute.

## Three faults of the body poses, last
Do these after the faces, all in one step; everything else in the poses stays as it is.
- **bend at .3 to .6** (`out/moves.jpg`, pictures "bend 0.30" and "bend 0.55"): the chest squashes flat, the neck opening lies on top of the blouse and the collar gapes like a mouth. She must fold like a body: first the hips go back and the chest leans towards us, foreshortened but round, neck stump and collar stay one piece and tip forward together; the black opening turns from above, to the front, to below. The hanging head keeps in front of the sleeve or behind it, never half and half on her face.
- **lift** (from behind): the sleeves come out from behind the back at 419,622 and 665,650 like stuck on. The sleeve must grow out of the shoulder seam: one outline from the neckline over the shoulder into the raised sleeve, two or three folds running into the armpit, as in `ref/13-from-behind.jpg`. The hair in her hands is round on top, not pointed.
- **hug, grip hand**: her right thumb is a spur at 398,1158. A gripping hand: thumb and fingers form a C with an opening of .17 k, so that his wrist fits in between; the thumb is drawn in `hands`. The hole between chest and right sleeve at 448,638 closes: the sleeve lies against the chest down to y 700.

The paintings were made quickly: in `side` the skin is smoother, in the lying ones the ribbon starts at the neck too thick. Where they contradict her painted head in `ref/1-upright.jpg`, that one is right.

## What I will look at
1. At phone size, without a word, I must know which face it is. Tired and dead are the hardest pair: with tired somebody is still there.
2. She stays the same woman in all of them.
3. The in-between pictures: smile that goes out (mouth first, then the eyes), sinking lids, sliding hair, running tear. No jump, nothing outside the face.
4. Eyes: what is tender in her and what frightens is in them. Lids, iris and wetness belong together, drawn with the care of the present ones.

## How to work
The paintings and the present state are attached; they need no second look. Write all faces completely, then `node shoot.mjs faces`: one Chrome start, `out/faces-all.jpg` (paintings beside yours) and `out/faces-moves.jpg` (16 in-between pictures). For the three body faults take `node shoot.mjs poses` once, together with the second round. Collect all faults, fix them in one step, take the pictures a second time, fix what is clearly wrong, `node shoot.mjs check`, stop. Not more than two rounds of pictures: afterwards we look and write you one exact list. Say in five lines what is not right yet and in which picture.

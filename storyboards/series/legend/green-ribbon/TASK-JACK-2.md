# Jack's head, second way (test of a better way of working)
OWN: `tools/svg2d/lib/legend-gr-jack2.mjs`, `tools/svg2d/lib/legend-gr-jack2-proof.mjs`, out/legend-gr/jack2/. Touch nothing else.
## Why a second way
The first head was drawn from nothing. Our engine already has a face engine that turns, tilts, blinks, talks, cries and screams without faults. Start there and give it a new man.
## Read only these
1. `tools/svg2d/lib/folklore/cast/br-heads.mjs`: the usage block at the top, `head()` and the KIT it exports.
2. `tools/svg2d/lib/folklore/cast/bn-heads.mjs`: how one more person is added on top of it (`castOf`, who "luca", and his hair function). This is your example.
3. `FIX-JACK-A.md` (what went wrong the first time), design/bar/succubus-people.jpg.
Colours: own constants in your file, taken from the painting: cheek #c78e7b asleep under the television, #eba579 in warm light, hair #522d29.
## Targets
design/ref/k1-first-v2.jpg (his head, asleep) and design/ref/s2-cast.jpg (his head, awake). Cut both out first and look at them enlarged.
## Steps. After each: a picture, match.mjs, look, correct
1. Skull, face shape, features: a new cast entry `jack` on the face engine. Longer face, clear jaw corner, square chin.
2. Hair: his own function. Thick loose waves swept back, locks that break the outline, drawn strands inside every lock.
3. Stubble as a dense band of short hairs, brows with single hairs, two or three hand-cut shadows, the thin cold rim on the side that faces the set.
4. Neck, collar, matt dark green tie.
5. The proof sheet: asleep, awake beside the paintings (at least 700 px each), then frightened, laughing, screaming, side, back, from below, from above, on his own left shoulder.
## Finished when
match.mjs on both cuts shows colour under 12 and detail over 75 %, and no view has a loose line, a gap or a second edge. Not reached after six tries at one step: stop and report the numbers.

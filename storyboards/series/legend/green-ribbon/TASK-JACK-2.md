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
## Step 6, after the first look (16:55): hair and small things
1. Lock ends are blunt like paint brushes. Every lock must thin out and end in a soft bent point.
2. Awake, the hair stands off the sides of the head like a mop: let it lie close at the temples and over the top half of the ears, short at the nape.
3. The ends have black caps. Remove them: the ink outline is one line round the lock, thicker below, thin on top.
4. Brows: no spikes along the upper edge; three or four fine hairs at the inner end only, as in the painting.
5. Asleep: the flat brown leaf above the ear and the black step at the temple are faults. Hair swept back from a high free forehead; the ear lower and further back; closed eyes are ONE clean line each, slanting down to the outside.
6. Nose: a thin line on one side, never a black bar.
7. Stubble asleep: hairs denser and longer along the jaw, as in the painting; fine skin grain.
## Step 7, the last one (17:15): clean the version of step 6. ONE round
Everything not named here stays exactly as it is.
1. Remove the skin grain completely: it reads as a dot pattern. Plain skin tones. Also remove the dotted dark edge at the forehead and temple.
2. Ears free of bars. Sideburns: a few short soft hairs in front of the ear, in every view, never bars or parallel strokes.
3. Closed eyes give NaN when shut >= 0.95 (width and height become 0). Draw only the line then. purecheck must pass on all poses, eyes 0 to 1 in steps of .05.
4. Hair from the side: the bald brown patch between the locks and the lock that stands up like a bow are faults. One full head of hair: long locks run from the forehead back over the whole skull to the nape and overlap.
5. Hair from behind: two or three layers of long overlapping waves from the crown down, not rows of small plaits, no bare skull below them.
6. Back collar: a normal low shirt collar, half as high, closed round the neck.
The measured numbers may drop when the grain goes. That is fine.

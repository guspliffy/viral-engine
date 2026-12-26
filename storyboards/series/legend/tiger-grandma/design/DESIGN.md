# DESIGN: What are you eating, Grandma? (wins over every picture)
Pictures: `google/` (756x1344), sheet `grandma-look-1.jpg`. Keys: **n1** (0 s) · **n3** (3.7) · **n2** (5.4) · **n4** (44-50) · **n5** (91) · **n6** (last). g1-g6 = first round, Grandma too cosy (only for staging). m1a/m1b/m2a/m2b = tries for the monster; m2a = her open mouth when she is not smiling.

## The creature (coded by Opus, once, with love; unique, no shared monster parts)
Starved tiger spirit in an old woman's shape. Corpse-grey skin, never flesh colour. Black tiger stripes through the skin of forehead, cheeks, neck, arms (they get stronger with time: faint at 0 s, clear at 44 s, black at 91 s). Eye sockets black, one small pale amber point each; when she enjoys a bite the eyes shut. Thin twisted neck, spine like knuckles through the torn indigo jacket, head hangs lower than the shoulders. Arms far too long and thin; big hands of simple shapes, long black hooked claws that SLIDE OUT of the fingertips when the chewing stops and back in when it goes on. Deep red shawl with faded white flowers (slips back at the end, two round torn ears). Jaw twice too long, crooked needle teeth, black gums.
**The cheek is her main sign:** one cheek bulges like a ball and works all the time. Cheek moves = safe. Cheek still = danger. It must be readable in every picture she is in.
**The tail:** the only warm colour of the monster, thick, orange and black, a creature of its own: slow, muscular, its tip curls when she enjoys herself.
How she moves: hardly at all, only the jaw. Then one thing at a time, slowly, too far (head, arm, neck). Voice always tender. Fast only once: 28 s, the tail round the ankle.

## Wrong in the pictures, don't copy
- **Nose:** some have a skull hole (n1, n2, n3: two noses). Ours: one flat, broad, dark old woman's nose.
- **Red-brown tears in the cheeks** (n5, n6): ours black, no blood anywhere.
- **n4:** the tail is in two pieces and there is a second bed; hair looks like a beard. One unbroken tail from the bed edge to the ankle, hair falls to the sides, one cheek full. The boy must look small under a LOW bed.
- **n3:** no second bed and no girl behind; only her mouth and darkness.
- **n5:** the tail end lies uneaten in her left hand: bite it off short, tufts of orange hair. The picture starts at her mouth and follows the tail down to the empty loop beside the boy's bare foot (STORY.md). Children stand further front.
- **n6:** eyes too bright, small points only; shawl round the shoulders; the lamp lies broken; a door closed by the other hand behind the children. The boy is SMALLER than his sister (5 and 9).
- **Hands:** the children's hands smooth and simple, no nails, no knuckle lines.
- Stripes are missing on the face in n2, n5, n6: always there.

## People (movement base + stock bodies; new head and clothes only)
- **The girl, 9:** two short black braids, fringe, big dark eyes, cream nightshirt with small blue flowers. Barefoot. From 72 s a red mark round one wrist.
- **The boy, 5:** very short black hair, big ears, turquoise pyjamas too big for him (sleeves over the hands), barefoot.
Look first at `base/people/`: fy-gran, red-envelope, wendigo-kids, eg-kids.

## Set (one bedroom, one short yard)
Poor wooden farmhouse in the hills of Taiwan, about 1960: big old dark red lacquered bed with a carved frame, floral quilt, plank walls, small window with bars, bedside table with oil lamp and the glass with the teeth, plank door. Second place in the same room: UNDER the bed (slats as a low ceiling, strip of light along the floor), used for a third of the film: design it with as much care. Yard: one shot, bamboo, path, moon. Bank to start from: `red-envelope-home`, `pskin-bedroom`; new design.
**Light:** 0-62 s one oil lamp, warm from below, blue-black behind, ice-blue rim on her. 62 s lamp falls: from then on only cold moonlight. Strong colours only: shawl red + thread red, tail orange, the boy turquoise.
**Props that must be big and plain:** glass with teeth, bowl with countable peanuts (9, 8, 5, 2, 1, 0), red thread, bamboo twig with a bow, torn sack, the last peanut.

## Sound
The CRUNCH is the film's own sound: dry, loud, real peanut shells, at 0.2 s and all through; every time it stops, everything stops (no music under it). Variants: peanut, false teeth (long, splintering), fur and tail (wet, muffled, with a small crunch). The tug of the thread = one plucked low string. A child's music-box-like lullaby, played too slowly, only when she speaks tenderly; under the last picture nothing but breath. Real recordings: `node tools/sound/shelf.mjs <mood> <event>`.
Voices: N narrator, M girl, B little-boy, G grandma (kind and warm, NEVER the hag: the contrast is the point).

## Cover
Title **What are you eating, Grandma?** worked into the scene (idea: scratched into the wood of the bed's edge by a child, the open clawed hand hanging down in front of it, one peanut in it). Own layout. Painted with Google or, after 26 Dec 23:42 Berlin, Codex.

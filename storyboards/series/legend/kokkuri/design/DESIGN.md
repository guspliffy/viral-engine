# DESIGN: the coin game (Kokkuri-san), wins over every picture
Pictures: `google/` (756x1344). Keys to match: **n1** (0 s) · **n2** (1.7) · **p3** (2.5) · **i4** (3.8) · **p5** (5.2, under 1 s) · **p5b-fix** (5.9) · **p6** (8.0) · **n7** (10.0) · **p27** (55 s) · **p9** (last). Sheet Jonny locked: `coin-game-pictures-2.jpg`. For the later scenes i5 (hand shooting at us, shot 23) and i6 (shot 25) show staging only. Not used: i1, i2, i3, n3, n5, n6, n9, n9-v1.

## Wrong in the pictures, don't copy
- **Hands:** all pictures draw nails, knuckles and creases. Ours: smooth simple shapes, short fingers, no nails, no knuckle lines (Jonny). Only the creature's black finger has joints.
- **The coin:** one plain worn bronze coin, no hole, no writing, no gate sign, the same size in the room everywhere (about two child's fingertips wide). In 5a/5b it is only the CAMERA that is close.
- **p5b-fix:** the black finger is patched from two pictures, and it lies on the wrong side: it must push YUI's finger (orange sleeve) to the edge, as in p5, rounded tip, no claw.
- **p9:** the orange finger in front must go. Only Mio's finger is on the coin, the place opposite her is empty. Yui's face hangs upside down there: keep it, the gentle smile must be readable upside down (turn the head to about 150 degrees if it isn't).
- **p6:** the creature's skull is far away. In our shot it hangs close above both girls, so its size stays the same as in 1 and 7.
- **p27:** it stands like a wolf on legs. It has no legs we ever see: neck and body come down out of the smoke hole.
- **n1:** two grey human-like arms; from second 5 on the fingers are black. ONE decision: arms grey-black fur, fingers long, black, wet, in every shot.
- Paper: the words NO and YES and one small red shrine gate at the top edge, always in the same places: NO left, YES right as Mio's opposite (we) see it.

## People (movement base + stock bodies; new head and clothes only)
- **Mio, 10:** straight black bob with a fringe, one yellow star clip on her left side (the viewer's right), round face, big dark eyes, tears from the start; dark green pyjamas with small white rabbits, white piping.
- **Yui, 14:** slim, long black hair in ONE loose braid over her right shoulder (viewer's left when she faces us), orange tie; orange knitted cardigan, white nightshirt; light grey-brown eyes. The braid needs its own movement: it is grabbed in 6, dragged in 26, hangs in 30.
- **Yui after (30, 31):** same head, pale grey, black eyes with a tiny pale light, the face of a gentle sister, not a scream. Neck as long as an arm, every bone visible; arms far too long; body out of the hole in the ceiling. Badge "Yui" on the cardigan, readable on a phone.

## The creature (coded by Opus, once, with love; unique, nothing reused)
Fox, dog and raccoon dog in one starved body: long bare animal skull, torn ears, wet grey-black fur, eye holes with one tiny pale light each, a thread of spit. Neck and body one long rope out of the smoke hole. In the fur: faded ribbons, hair clips, plasters, small faded cloth badges, one torn red sleeve with a small grey hand. One clean new badge: "Yui".
How it moves: never walks. It lets itself down, stops dead, tilts its head like a dog. It never hurries, except at the snap in 11. The eye lights follow the coin, not the girls. In 27 its jaw follows the word times of L22 and L23 (`lib/mouthtime.mjs`); in 7 it moves half hidden behind the finger on the word "lie" (hint).

## Set (one room, all film)
Small old Japanese room: low round wooden table, tatami, paper sliding doors behind Mio, folded bedding on the right, dark beams, square smoke hole over the table. One candle in a dish on the viewer's left. Reuse the structure from the set bank, new design.
**Light:** candle gold on faces against blue-black, ice-blue rim on the creature. The candle burns lower with each answer (a small clock for the count to four). From 58 s: only cold blue moonlight through the smoke hole. Orange (Yui) and green (Mio) stay the only strong colours.

## Sound
Pulse from 10 s that speeds up with every question and stops dead at the shove (47 s). The coin's scrape is the film's own sound: loud, dry, alone at 2.5 s, then once per answer (four times). One warm koto phrase = the sisters: at the laugh, bent at 35 s, one note at 49 s, whole again under the hand at 60 s. Storyteller's voice in 27: the same voice with a little room and breath on it, clearly out of this mouth, never distorted. Real recordings: `node tools/sound/shelf.mjs <mood> <event>`.

## Cover
Title **The coin game**, painted into the scene (for example brushed on the paper instead of NO and YES, or scratched into the coin), its own layout, not the frame-0 picture and not like Teke Teke's cover. Painted with Google (ChatGPT is near its limit until 26 Dec 23:42 Berlin), way of working: `google/run.sh`.

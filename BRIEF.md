# Draw Nell's head

Nell is the monster of our horror short "The Green Ribbon". Her head was cut off long ago and a green silk ribbon holds it on. When the ribbon loosens, the head hangs sideways, swings upside down in front of her husband's face, and lies on the carpet, still looking at him with love. What makes people shiver is a lovely, tender face in the wrong place, much too still.

Millions of people see it on a phone, 1080 x 1920, 30 pictures a second, often with her face filling the screen. Please code her head as one SVG module that we can turn, tilt, hang and swing in every shot.

## What she looks like
The four paintings in `ref/` decide everything: shapes, colours, light and how much is drawn.
- `1-upright.jpg`: her head on her neck, the ribbon tied in a bow. The neck, the ribbon and the start of the shoulders are yours; the dress is not.
- `2-sideways.jpg`: the first picture of the film. Cold television light from the right catches the edges of the hair and jaw. Her husband, the chair and the dress are not yours.
- `3-upside-down.jpg`: hanging by the ribbon, chin up.
- `4-on-the-floor.jpg`: lying on the carpet, hair spread out and partly over her face. The carpet is not yours.
`the-film-frame.jpg` shows painting 2 in its scene. `style-bar.jpg` is a finished frame of another film of ours: that is the finish we reach in code today, and she should be richer than that.

The paintings look like a coloured woodcut: ink lines that swell and thin, flat colour with hand-cut shadow shapes, fine drawn strokes inside them. Ignore their paper grain. The numbers can be fooled by speckle, and we don't want speckle.

## What I will look at when I judge it
1. Beside the painting at phone size, is it the same woman, drawn with the same care?
2. The hair. It is the biggest part of her: thick curling locks that cross over each other, near-black gaps between them, fine strands inside, soft bent ends. It grows from her skull and always falls towards the floor, whichever way the head is turned.
3. The eyes. Very large, pale grey, thin dark rim, tiny pupil. They never blink, and `look` moves them.
4. She holds together from every side in the turn sheet: nothing loose, doubled, open or jumping. She also needs a proper side view and a back of the head.
5. The swing. The skull leads, the hair follows a little late, the tips last, and everything settles softly. Locks keep their length and their roots; nothing pops from one picture to the next.

## The interface our film calls
```js
export function nellHead(o) // -> { back, front, at }
// back, front: SVG strings; our film draws her body between them. at: { chin, neck, mouth, eyeL, eyeR } screen points
// o.x, o.y  centre of the head in px      o.k  crown to chin in px (150 to 1100; draw fewer fine lines when small)
// o.yaw     -180..180, + = she turns to screen right      o.pitch  + = looks down      o.roll  any angle, + = clockwise
// o.look    [-1..1, -1..1] eyes      o.talk  0..1 mouth opening, teeth barely seen, never a grin
// o.hair    "hang" (falls towards the bottom of the screen) | "floor" (spread on the ground at screen height o.ground)
// o.ribbon  "bow" | "hang" (runs from the cut under her chin up out of the picture) | "floor" (lies loose behind her) | "none"
// o.light   { from: [x, y], a: 0..1 } cold rim light, optional      o.t  seconds
// o.past    optional (t) => ({ x, y, roll }), the head at an earlier time: use it to let the hair follow late
```
With no neck below it ("hang", "floor", "none") the cut under the chin is plain black with a thin dark red edge. No gore.

## How to check
- `node shoot.mjs targets` draws your head beside each painting with a map of the differences and three numbers. `node shoot.mjs sheet`, `swing` and `check` make the turn sheet, twelve pictures of a swing, and the technical check.
- Open the pictures and trust your eyes over the numbers. Compare at the size of a phone as well as enlarged.
- `example/rose-hair.mjs` is hair from another film of ours that hangs correctly at any roll. Useful for the method; Nell must not look like her.

How you build it is up to you. A real head in three dimensions with locks rooted on the skull has worked well for us, because the same head then serves all views.

## Finished
All four paintings matched as closely as you can get, the turn sheet and the swing clean when you look at them, and `node shoot.mjs check` passes. Work on your own until then. If something can't be reached, finish the rest and say what is missing. Pictures close at 18:15 local time, because other jobs then need the memory (`shoot.mjs` tells you). Plan for that: a complete head early, then rounds of improvement, and `nell-head.mjs` always in a working state.

At the end tell me in a few lines what is good, what is still wrong and in which view.

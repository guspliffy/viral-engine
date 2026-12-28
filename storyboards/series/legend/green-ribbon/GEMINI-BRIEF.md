# Your task: code the animated film "The Green Ribbon"
This folder: `storyboards/series/legend/green-ribbon/`. Run every command from the repo root. Colours of Nell and the light: design/DESIGN.md.
You are the only coder of this film. Story, words, voices, look and pictures are finished and locked. Don't change a line, an order, a design or the length. If two documents disagree or something is missing, stop and ask.
## Read first, in this order
1. `docs/series/folklore-paper.md`, sections 3 to 7: how our films look and move.
2. design/DESIGN.md (story facts, clothes, what is green, "Wrong in the pictures"), then the pictures: COLOUR, LIGHT and DETAIL are decided by the pictures, k1-first-v2 first. The pictures in design/ref/ (use -v2 where it exists).
3. STORY.md (34 shots), SHOT-SPEC.md with its state table, timing.json (made from the finished voices: the only clock).
4. `tools/svg2d/lib/folklore/base/README.md` (people and moves), `tools/svg2d/API.md` by section.
5. The example to measure yourself against: `storyboards/series/legend/plague-child/` with `tools/svg2d/lib/legend-pc-*.mjs`. Same finish, line, shading and care. Don't copy its characters.
## The bar: as good as our best films, or better
The producer wants a result similar to or better than what we make ourselves, really close to our style, with a monster as detailed as ours. Look at the pictures in design/bar/ BEFORE you write a line: `izanami-0`, `izanami-mouth`, `succubus-beast`, `succubus-beast-rig`, `teke-first`, `teke-table` (monsters) and `succubus-people` (people, hands, room). They are all SVG from code, like yours. Read how they were made: `tools/svg2d/lib/folklore/cast/iz-izanami.mjs` (424 lines for ONE creature), `tools/svg2d/lib/legend-bn-beast.mjs`, `tools/svg2d/lib/folklore/cast/tt-teke.mjs`, and the finish in `tools/svg2d/lib/folklore/finish.mjs`. Learn the craft, never copy a face, a body part or a move: every monster of ours is unique.
**Our style in short:** dark ink outlines that swell and thin, rich flat colours, 2 to 3 hand-cut tone patches inside EVERY shape, fine drawn lines inside the patches (hair, cloth, wood, stubble), light paper grain, a cold or warm rim light on the edge that faces the lamp, pattern and small story things everywhere, one strong light and deep corners. Never plain vector shapes, straight tubes, perfect circles, soft gradients, or an empty wall.
**Nell gets the biggest share of your work.** She is frightening because a lovely face looks at you from the wrong place, so all the detail goes there:
- Hair: one full soft mass of copper waves, as in target-nell-face.jpg, attached to the skull in every position, falling by gravity from wherever the head hangs, its ends a little late.
- Face: pale rose skin exactly as in k1-first-v2 (cheek #c1a0a6), clearly paler than Jack. Violet only round the eyes and in the soft shadows. Eyes very large, pale grey, thin dark rim, pinpoint pupil. They never blink and always find Jack. Mouth closed, except where SHOT-SPEC says it opens.
- The cut: a thin dark red edge, plain black inside, skin a little grey and tight around it. No blood picture.
- Ribbon: real silk, a light and a dark side, a fold where it turns, fine frayed threads that get more from shot to shot.
- Dress: pleats that move, seams, stitches, the black buttons, creases at elbow and waist, a rim of television light.
- Hands: detail in light and skin tone only. The shape stays simple.
- She must be truly dangerous, close to disturbing: too still, too near, too tender. Never a grin, never cute, never just pretty.
Jack, the room and the road get the same finish: `fine: true` for Jack, dressSet, lightRoom, castShadow and moving dust in the television light.
**Your own test:** put your Nell beside s1-nell and beside `izanami-mouth` at the same size. If yours looks simpler, emptier or tamer than either, she isn't finished. Work on her until it doesn't, then show her.
## What you write
- `tools/svg2d/lib/legend-gr-*.mjs` (look, Nell, Jack, room, road, props, scenes) and `storyboards/series/legend/green-ribbon/board.mjs`, with the board contract from the head of `tools/svg2d/board-render.mjs` (W, H, FPS, DUR, HEAD, TIMELINE, parts(t), draw(t), probe(t)).
- 1080x1920, 30 pictures a second, everything SVG from code. No bitmap, no traced or embedded painting. The paintings are the target, not material.
- Same time in = same picture out: no Math.random, no clock, no state kept between frames.
- Don't edit shared files (tools/svg2d/*.mjs, lib/folklore/**). If a shared piece is wrong, say so.
## Nell
One rig, one file, used by every shot. Two bodies in one: the body (upright, neat, quick) and the head, a weight on a ribbon. Head movement = body movement a third of a second late, a damped swing, gravity always down in the ROOM (when the picture tips, the room tips with it). The ribbon is a strip of silk with two ends that stay fixed at collar and head; it bends only from slack and is straight under weight. Her neck never stretches: there is a gap. She works from every side the shots need: front, side, back, without a head, head alone.
Jack is a person of the movement base with a new head and new clothes, never a copy of an existing one.
## Hands, arms, contact
Simple hands: one clean shape, a thumb, 3 or 4 short soft fingers, no nails, no knuckles. Every hand that holds something is placed by the contact helpers on the thing, never by eye. Count in every shot: two arms per person, no more, no less, none ending in the air. Decide per frame which arm lies in front of which body.
## Measure while you work
After EVERY picture you make: `node storyboards/series/legend/green-ribbon/tools/match.mjs <painting> <yours> <out.jpg> x,y,w,h x,y,w,h`. Open out.jpg and look at it. Then change only the two or three worst cells and measure again. Keep a change only if it got closer; otherwise put the old version back. "too plain" means: more drawn lines, folds, strands and pattern inside the shape, never noise.
## Before you say "done"
Run limbgate, headcheck, armcheck, framecheck, purecheck on the board. Make strips of 12 pictures a second at every shot with hands or two people, look at them enlarged and trace every arm from shoulder to fingertip. Compare each key moment side by side with its painting. Report: what is finished, what is not, every known fault with its second. A fault you name is fine, a fault you hide is not.
## Start small
First Nell alone (a sheet: front, side, back, hanging sideways, upside down, headless, head on the carpet) beside her painting and the bar pictures. Then seconds 0 to 4 (shots 1 to 3). Stop there and report.

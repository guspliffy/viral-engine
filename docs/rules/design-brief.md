# Design brief: Opus designs, Fable reviews (ON TRIAL from 1 Dec 2026)

Jonny, 1 Dec 2026: "i would like the design to be done by opus but opus should be instructed to give it all for the love
of the detail and video ... with fable as reviewer". And: "the video should be as realistic in their style as possible.
their shouldnt be weird looking scenes. the design for the videos is really important to me. they should look appealing."
Trial videos: one folklore + one crime (1 Dec). Judged against El Coco + Yuki-onna (Fable designed).

**How to draw it: `docs/rules/design-guide.md`** (ON TRIAL from 1 Dec 2026, a living paper). This brief says what the
process and the bar are; the guide says how to get there on the first try (views that read at phone size, bodies,
beds, night light, the sheets to hand over) and which glitches to design out before Sol. The designer reads it before
drawing a line, the reviewer cites its sections, and every video's review rounds update it (step 5).

## The process (five steps, in this order)

1. **Opus designs** (the director, or an Opus subagent with this file AND the design guide in its prompt), in the
   guide's order of work (A0: read sentence, view, size, camera, black blocking, bodies, light, detail last). Fable 5.2
   makes NO designs.
2. **Opus self-check before anyone else sees it:** render every character (turnaround + 3 acting poses) and every set
   (each light state) as still sheets, plus frame 0 full size and the held moment full size. Under each sheet write
   **three details added out of love** (a concrete thing, not "texture": "wax drip frozen mid-run on the candle",
   "darned patch on the quilt corner"). Run the checklist below against the sheets. Any NO -> go back, redo, re-render.
   Add the guide's phone sheet and measuring pass (A12): every shot still at 360x640 with what a stranger would call
   it, and the measured sizes and light values next to each hero still.
3. **Fable 5.2 reviews the sheets EARLY** (subagent, model claude-fable-5-2, effort xhigh), before any shot is built.
   Fable gets the sheets + this file + the design guide + the bar sheets, and returns a numbered fix list (each item:
   where, what is wrong, the concrete fix, and the guide section it breaks or `NEW`) and a last line `DESIGN: PASS` or
   `DESIGN: FIX <n>`. Fable reviews, never draws or codes.
   One round; a second round only if the first returned FIX and Opus's fixes need confirming.
4. **Design is its own gate:** no shot, board or builder task starts until the sheet has passed (Fable PASS, or every
   item of round 1 fixed and confirmed in round 2).
5. **The guide learns from the round** (Jonny, 1 Dec: "updated from video to video so old mistakes dosnt get
   repeated"): right after Fable's round 1 the director adds each `NEW` kind to the guide as one how-to line, tallies
   the known kinds that came back, and fills the video's scoreboard row (guide, Part C). Sol's round 1 does the same
   for Part B. The edit travels in the video's own pull request.

## The bar to beat

Look at these before drawing a line (producer's project files, videos/folklore-legend/):
- **Tiger at the Door** (`tiger-door/design/korea-sheet.jpg`): warm, coherent palette per scene (dusk purple, moonlit
  blue, lamp amber), clean appealing faces, the creature readable and charming-scary, sets with real architecture.
- **Sandman** (`sandman/design/sandman-sheet.jpg`): one strong light idea per shot (gold sand glow in blue night),
  simple shapes that read instantly on a phone.
- **Baba Yaga** (`baba-yaga/design/`): rich props and set dressing (bone fence, skull lanterns, log house detail).
- What went wrong before (do not repeat): El Coco's very long bony detailed fingers and stretched proportions read odd;
  Yuki-onna draft 1 had a lightning-bolt breath and a boxy body block; Strigoi heads came off necks; flat light.

## Checklist (every item YES on the self-check sheet, or go back)

**Appealing + realistic within the style**
- [ ] Every character has believable proportions for the style: head/body ratio consistent across all shots, limbs of
      plausible length, joints where joints are. Nothing stretched, boxy, melted or "almost a person".
- [ ] Faces are appealing: clear readable eyes, a real expression (fear, love, menace), consistent from every angle.
      A monster is scary by design (silhouette, eyes, posture), never by looking broken or glitchy.
- [ ] Sets are real places: architecture, furniture and props sit on the floor in one perspective, at true scale to
      the people, with contact shadows. No floating, no cut-off objects, no empty wall where a home would have things.
- [ ] Light is painted and motivated: each scene has a key light you can point at (moon, candle, lamp, phone screen),
      warm vs cold contrast, soft shadows under people and props. Never flat, never near-black in the first 8 s.
- [ ] Colour: one palette per scene, harmonious, no muddy greys. The threat reads against its background (silhouette
      test: fill every figure black, can you still tell who is who and what they do?).
- [ ] Nothing in any shot would make a viewer think "that looks weird" for the wrong reason. If unsure, redesign.

**Loving detail (Jonny 30 Nov)**
- [ ] Hero shots (frame 0, the held moment, the reveal) get the biggest detail budget: texture (wood grain, plaster
      cracks, cloth weave, stitching, rust, wax), small story props, light falloff, atmosphere (dust, breath, mist).
- [ ] Every room tells who lives there: at least 3 story props per set (a toy, a photo, a cup, a calendar...).
- [ ] Three named details out of love per sheet (written under the sheet).

**Simple hands (Jonny 1 Dec, PR #409)** — the ONE exception to loving detail
- [ ] Hands are one clean silhouette, a clear thumb, at most 3-4 short rounded finger lobes. No knuckle lines, nails,
      per-finger creases, fanned or thin separate fingers. Creature claws = a few simple tapered shapes on that silhouette.
- [ ] Use `attachedArm` from tools/svg2d/lib/limbs.mjs (look 'simple', default after #409). Hands always attached.
- [ ] The detail goes into what the hand DOES: a clear pose, solid contact on the prop.

**Characters act (Jonny 30 Nov)**
- [ ] Every character design exposes acting params: breathing, blink, head turn, eye direction, mouth (talk), hand
      poses, hair/cloth sway, weight shift. The creature has its own signature motion.
- [ ] Frame 0 moves within 0.3-0.8 s and keeps moving (a strip of frame 0 over 0-2.5 s at 12 fps is on the sheet).
- [ ] Heads and necks stay attached on every turn/tilt (`attachedNeck`); check burst frames on the sheet.

**House rules**
- [ ] No lettering anywhere (subtitles are added later; covers lettered separately).
- [ ] Deterministic: hash() seeds only, no Math.random, no clock.
- [ ] Frame 0 = a strong weird image that raises a question, the threat big on screen.

## Fable's review prompt (copy)

"You are the creative head reviewing a design BEFORE it is built. Attached: the design sheets, frame 0, the held
moment, the frame 0 strip, the bar sheets (Tiger, Sandman, Baba Yaga), and the design brief. Judge like Jonny: is it
appealing, realistic within its style, lovingly detailed, are hands simple and clean, do the characters look like they
can act, is anything weird-looking? Compare against the bar: name where it is below it. Return a numbered fix list,
each item: sheet/cell, what is wrong, the concrete fix (shape, colour, size, light), and the design guide section it
breaks (for example A5.2) or NEW when the guide has no line for it. At most 15 items, most important first. Last
line: DESIGN: PASS or DESIGN: FIX <n>. Do not draw, do not write code."

## At delivery

A short honest comparison of the design against El Coco and Yuki-onna (what is better, what is worse, Fable's round-1
item count vs theirs), so Jonny can judge the trial. Say whether the designer had the design guide, and how the
round-1 count compares with the guide's baseline (13 and 15 without it; the guide is kept at 7 or fewer and no second
round).

# Design brief: Opus designs everything and codes the monster (from 21 Dec 2026)

Jonny, 1 Dec 2026: "i would like the design to be done by opus but opus should be instructed to give it all for the love
of the detail and video ... with fable as reviewer". And: "the video should be as realistic in their style as possible.
their shouldnt be weird looking scenes. the design for the videos is really important to me. they should look appealing."

**The trial and its verdict (1 Dec 2026).** Opus designed everything and Fable only reviewed, on six videos. Fable's
first round came back with 13 and 15 fixes without the design guide, then 13, 15, 8 and 15 with it, a second round
every time (La Mano Peluda, the Axeman, then the Aufhocker, Bloody Mary, Villisca, Setagaya). Sets, rooms, props and
light came out well; people and creatures did not, so Fable designed those from 1 to 21 Dec.

**Now (Jonny, 21 Dec 2026):** "cut fable out of the workflow for now and you opus5.6 should make the designs and detailed
parts". People come from the stock cast, so the open risk is the monster: it is built against the Codex sheet Jonny
OKed, and a fresh agent that designed nothing checks it.

**How to draw it: `docs/rules/design-guide.md`** (a living paper). This brief says what the process and the bar are;
the guide says how to get there on the first try (views that read at phone size, framing, night light, finish, the
sheets to hand over; its sections on bodies and faces are the record of what went wrong with people) and which
glitches to design out before Sol. Every designer reads it before drawing a line, the design check cites its sections,
and every video's review rounds update it (step 5).

## The process (five steps, in this order)

1. **Opus designs the characters and creatures** (`creative-director`, effort high; this file and the design guide in
   its prompt) and codes the monster and other detailed parts itself, beside the Codex sheet: every person, animal and monster, with the
   turnaround (front, true 3/4, side, back), the poses the film uses (seated, in bed, reaching: guide A4, A5, A7), the
   face and its expressions, the hands, and the acting params.
2. **Opus designs the sets, props and light** (the director, or a `helper` with this file AND the design guide
   in its prompt), side by side with step 1 from the same shot list, in the guide's order of work (A0). It places
   the characters in the sets at true scale and frames the shots. One owner per file: where people and sets would
   share a clip lib, split it in two.
   **Self-check before anyone else sees it** (each side for its own part): render every character (turnaround + 3
   acting poses) and every set (each light state) as still sheets, plus frame 0 full size and the held moment full
   size. Under each sheet write **three details added out of love** (a concrete thing, not "texture": "wax drip
   frozen mid-run on the candle", "darned patch on the quilt corner"). Run the checklist below against the sheets. Any
   NO -> go back, redo, re-render. Add the guide's phone sheet and measuring pass (A12): every shot still at 360x640
   with what a stranger would call it, and the measured sizes and light values next to each hero still.
3. **One check of the combined sheets, EARLY** (a FRESH `creative-director`, effort high), before any
   shot is built. It puts the finished parts TOGETHER itself: `proof/combo.mjs`, 12-20 real frames at the plan's
   anchors (set + people + hands + props, one function per framing, frame 0 and the held moment among them), judges
   those beside the keys, and commits the file: the scene writers start from it (The Unquiet Grave: all 28 shots
   stood in 11 min, board $10 against $35). It gets this file and the guide, and returns a numbered fix list (each item:
   where, what is wrong, the concrete fix, and the guide section it breaks or `NEW`) and a last line `DESIGN: PASS` or
   `DESIGN: FIX <n>`. It is one check, not a loop: each side fixes its own items and the director confirms them with
   the measuring pass and a 12 fps strip of every held pose (guide A13). No second round.
4. **Design is its own gate:** no shot, board or builder task starts until the sheet has passed (PASS, or every
   item of the check fixed and confirmed by the director).
5. **No guide edit per video** (Jonny, 4 Dec): the item counts (people and sets apart, `NEW` kinds named) go into
   the ledger row's notes; the guide and the paper change only at the channel's review (`docs/rules/workflow.md`).

## The bar to beat

Look at these before drawing a line (producer's project files, videos/folklore-legend/):
- **Tiger at the Door** (`tiger-door/design/korea-sheet.jpg`): warm, coherent palette per scene (dusk purple, moonlit
  blue, lamp amber), clean appealing faces, the creature readable, sets with real architecture. Creatures since 2 Dec (Jonny: "rich in detail and look scary like real danger"): real danger by design (silhouette, eyes, posture, claws, wet texture), the film's biggest detail budget, never charming and never scary by looking broken. Toolbox, picked to fit each monster (Jonny 2 Dec: "depending on the monster ... generally they should look very scary and dangerous"; first used on the Tiktik v2): corpse-like colour, never bright
  cartoon green; almost human but wrong anatomy (too-long arms or neck, joints bending wrong, bones through skin; hands
  stay simple); a predator crouch, never standing like a person; a mouth wider than human with needle teeth; nothing
  cute (no curls); eyes with little white and a pinpoint pupil, the face half in shadow; one day-vs-night detail that
  decays. Sol paints reference sheets, Jonny picks one, the design follows it
  (refs: project files `videos/folklore-legend/tiktik/design/tiktik-v2-*.png`).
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
- [ ] **Props without names at phone size:** before the shots are built, every object the story needs (what a hand holds, what
      falls, what is found) stands on one sheet, each in its real shot colours, about 200 px high, no names. ONE fresh agent
      writes what each thing is. A wrong or slow answer = redraw it now. (The Succubus, 27 Dec 2026: a fresh viewer of the
      built film took the bowl of rings for pasta, the bloody cloth for a letter with a wax seal, the wax finger for a
      candle; all three were redrawn in the fix pass, inside shots that already stood.)
- [ ] **Cast line-up at phone size:** all people of the film side by side, every age and disguise, about 100 px high and without
      names. No two share the same head shape (crown, hair outline, beard) or coat shape; a person who changes age keeps one
      mark you still see at that size. (The bowl of rings, 27 Dec 2026: a fresh viewer took the aged baker's son for the
      friar, both bald with a grey fringe; every computed check had passed, the head was redrawn in the fix pass.)

**Simple hands (Jonny 1 Dec, PR #409; again 22 Dec after the Kuntilanak)** — the ONE exception to loving detail
- [ ] For EVERY figure: stock people, a video's own puppets, the monster, close-up inserts. A painted reference sheet's
      detailed hands are never copied; ask Codex for simple mitten hands in the prompt.
- [ ] Hands are one clean silhouette, a clear thumb, at most 3-4 short rounded finger lobes. No knuckle lines, nails,
      per-finger creases, fanned or thin separate fingers. Creature claws = a few simple tapered shapes on that silhouette.
- [ ] Use `attachedArm` from tools/svg2d/lib/limbs.mjs (look 'simple', default after #409). Hands always attached.
- [ ] A pinch or a point shows the thumb and ONE finger; the other fingers stay one shape.
- [ ] The detail goes into what the hand DOES: a clear pose, solid contact on the prop.
- [ ] Read every hand once as a stranger's sign: never one single finger up seen from behind (it reads as a rude sign;
      Sandman, 22 Dec 2026), no gun, no horns. Pointing, hushing and conducting get a thumb or an open hand.

**Characters act (Jonny 30 Nov)**
- [ ] Every character design exposes acting params: breathing, blink, head turn, eye direction, mouth (talk), hand
      poses, hair/cloth sway, weight shift. The creature has its own signature motion.
- [ ] Frame 0 moves within 0.3-0.8 s and keeps moving (a strip of frame 0 over 0-2.5 s at 12 fps is on the sheet).
- [ ] Heads and necks stay attached on every turn/tilt (`attachedNeck`); check burst frames on the sheet.

**House rules**
- [ ] No lettering anywhere (subtitles are added later; covers lettered separately).
- [ ] Deterministic: hash() seeds only, no Math.random, no clock.
- [ ] Frame 0 = a strong weird image that raises a question, the threat big on screen.

## The check prompt (copy)

"You are the creative head checking a design BEFORE it is built. Attached: the design sheets (characters,
sets, props and light); draw the frames together in `proof/combo.mjs` first (frame 0, the held moment, every set),
with the bar sheets (Tiger, Sandman, Baba Yaga), the design brief and the design guide. Judge like Jonny: is it
appealing, realistic within its style, lovingly detailed, are hands simple and clean (separate fingers, joints or nails = a fix item), do the characters look like they
can act, is anything weird-looking? Compare against the bar: name where it is below it. Return a numbered fix list,
each item: sheet/cell, what is wrong, the concrete fix (shape, colour, size, light), and the design guide section it
breaks (for example A5.2) or NEW when the guide has no line for it. At most 15 items, most important first. Last
line: DESIGN: PASS or DESIGN: FIX <n>. Write no code but `proof/combo.mjs`; try a small fix there and paste the exact change."

## At delivery

A short honest comparison of the design against El Coco and Yuki-onna (what is better, what is worse), and the count
of the design check: how many items were about people and creatures, how many about sets, props and light, against the
trial's first rounds (13, 15, 13, 15, 8, 15, a second round every time), so Jonny can judge the split.

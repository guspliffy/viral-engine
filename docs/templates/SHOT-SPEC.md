# Shot spec and fix list (director -> builder; copy, fill, send with `docs/templates/BRIEF.md`)

The director decides, the builder executes (`docs/rules/cost.md`, 2 Dec 2026 trial). A builder that has to guess has
been given too little: every line below is filled before the builder starts. If anything is missing or two lines
disagree, the builder stops and asks; it never picks a look, a pose, a camera or a beat on its own.

## Shot spec (one block per shot of the board)

```
SHOT <id>  <start>-<end> s  (line(s): <lines.json ids and the words said>)
STORY: <what the viewer must understand by the end of this shot, one sentence>
THREAT SIGN: <shots that start before 10 s posted: the threat or its sign in frame (eyes, cap, hand, shadow, monitor), and where; the place/name/date caption only over such a shot (story.md, 3 Dec)>
BEFORE NEXT BEAT: <what must be on screen before the cut, e.g. "the hand on the blanket edge, 0.6 s clear">
WHERE: <set/room id>; <character id> at <x, y, scale>, facing <left/right/3-4/back>; ... (every person and creature)
LOOKS: <who looks at what and WHY, with the time: "Ana looks to the door 2.1 s, because the knock"> 
ACTING: <pose or verb per character with beat times: "2.0 s freezes, 2.4 s slow head turn to door (0.5 s)">
PROPS: <prop id, who holds it how (grip), where it rests>
STATE: <what the story has changed so far and how it shows HERE: where the key prop is and whether anyone may see it, wounds / paper / wet / torn, sleeve and side, door open or shut; "as shot <id>" when nothing changed>
CAMERA: <shot size, framing numbers (centre, zoom), move start-end with easing; "hold" if none>
LIGHT/LOOK: <palette/light state from the design sheet; nothing new>
SOUND: <cue id and time, if any; library id from `node tools/sound/find.mjs <words>`, or NEW: <why no fit>>
REF: <design sheet / storyboard panel to match>
NOT: <the tempting wrong choice, e.g. "no cut away before 10 s", "do not show the face">
CHECK: <what the director will look for on the strip>
```

Picture hits: each scene file exports `HITS = [[t, "what"], ...]` in film seconds, from the same constants that move the
picture (axe lands, door shuts, claw taps). The mix takes its effect times from there, never by eye.

**STATE is one table, not a memory** (Red Envelope, 22 Dec 2026: 4 of 7 blocking check items were one state told two ways:
the ring shown before its reveal, a paper hand healthy again one shot later, healed twice, a sleeve blue after it had
turned red). Films with a change that grows (a curse, a wound, a transformation) put all STATE lines in one table at the
top of the spec, one row per shot. The close-up designer AND every composer read that table, and a close-up's default
arguments are the state of its shot. The design check reads the table against the film sheet first.

## Fix list (after a review, a strip check or a Sol round)

One numbered item per problem. Each says what is wrong, where, and how to fix it with a number, so the builder does
not have to judge:

```
FIX <n>  SHOT <id> at <time> s   (source: Sol r<k> item <m> / director strip / design check)
WRONG: <what is visible, e.g. "left hand floats 20 px above the table edge">
DO: <the fix, e.g. "move hand target to (412, 1180); keep the 0.3 s reach timing">
DONE WHEN: <how it is checked, e.g. "12 fps strip 3.0-3.6 s: palm on the table edge in every frame">
DON'T TOUCH: <what must stay as is: acting, camera, other shots>
```

Builder report: per FIX number DONE / OPEN (why) / ASKED (question), the strip paths, precheck result; at most 150 words.
Two builder rounds on one item, then the Opus senior builder takes it; a third, the director.

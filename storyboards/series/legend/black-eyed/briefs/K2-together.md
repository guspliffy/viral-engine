TASK K2: the moves June and Sam do TOGETHER, as ONE stock move file: hand on a mouth, held tight, hanging on an arm, warming a hand, running hand in hand.
stage: design
WHY: the film's warmth and its two "NO!" moments: June claps her hand over Sam's mouth, he hangs on her arm, he warms her frozen hand, and in the dark a hand is taken. Two bodies touching
is where stock figures glitch: hands must rest ON the other body, nothing passes through, faces stay visible.
DESIGN: C/design/DESIGN.md sections 2, 5; C/STORY.md rows 7, 8, 11, 17, 21-25, 28; times C/timing.json (shots, cues). TARGET (look once): C/design/ref/key-I4.small.jpg (held tight, from behind), key-I5.small.jpg (Sam at her shoulder).
READ: C/briefs/COMMON.md (its last section: the finer finish); stock/ACTIONS.md; stock/README.md via grep; the headers (lines 1-60) of stock/embrace.mjs, hold.mjs, life.mjs, feet.mjs; stock/presets.mjs entries girl-june, boy-sam; the headers of legend-bek-world.mjs and
legend-bek-props.mjs (blanket cape on Sam, phone). More as grep -n + slices (embrace.mjs is the working example of two people in one move).
OWN: tools/svg2d/lib/folklore/stock/siblings.mjs, stock/proof/siblings.mjs, append-only rows in stock/ACTIONS.md + README.md.
BUILD `sib(name, J, S, t, o)` -> { J: { pose, yaw, x }, S: {...}, order, dur, pts } + `drawSib(june, sam, s, at)` (draws both in the right order, hand layers between, cape via o.cape). k of Sam = 23 / 28 of June's at the same depth. Every move: from the rest stand, its action, a hold
that breathes (June and Sam always get live() idle; pinned hands do not lag), and an exit or the next move's start:
- clapMouth (7): Sam front, nose forward, talking (o.talk); June behind him; at o.at her near hand comes round and lies ON his mouth in 5 f, eyes go wide, she pulls him back 0.2 hh. Views 90 / 35.
- holdTight (8, 9, 10): one arm round him, his face at her ribs, his fists in her jumper; 3/4 front, 3/4 back, back; `o.heads(t)` both heads whip to a screen direction (9: three times, 6 f each, June first, Sam 3 f later).
- selfClap (11): Sam alone: mouth opens for "OK", at o.at BOTH own hands land on it in 5 f (eyes over the fingers); 3/4 and front.
- hangOnArm (17): June's far hand on a door point (o.hand screen target), Sam holds her other forearm with both hands and leans back with his whole weight, knees bent, heels sliding 0.1 hh; she is tugged 4 deg.
- warmHand (21): facing each other, he holds her white hand in both of his at his mouth and breathes on it (return the hand point for frost + breath); she looks down at him.
- phoneCall (22-25): June takes the receiver from the hook (point given), at her ear in 12 f, face lights up; Sam beside her tugs her jumper, then his arm reaches up for the receiver, 0.4 hh short.
- takeRun (28): June stretches one hand back, Sam reaches, gap 0.3 hh at o.dark; plus runHand: June runs away or toward camera pulling a small partner by the hand (o.partner "sam" | "girl": give the hand point when the coded girl is the partner).
DONE WHEN: sheet siblings-moves.jpg (each move 6 frames, in cape / without) looked at once; the proof board plays every move start to end and into the next at 12 fps, yaws used: limbgate, armcheck, legcheck, headcheck, facecheck, contactcheck: 0 or "intended".
OUT OF SCOPE: June at the door / with the girl / in the closet (K3), sets, shots.

# What are you eating, Grandma?: frame check (director, 26 Dec 2026, the ONE fix pass)
**timing.json is changed** (4, 5, 13, 18, 19, 20, 24, 26, 28, 30 are shorter, new cues fall36, open37): the film is 4 s shorter. First look whether every move in your shots still has room on the new cues; speed moves up, cut waits, never clip one.
Fresh viewers: opening guess 51 % at 10 s, seconds 5-10: 83 of 100; ending understood. They named the places below. What is not named here is approved: DON'T TOUCH IT.

## FA: shots 1-12 (LIB/legend-tg-scene-a.mjs)
1. **4 (5.4 s): "a beetle or a sack" for half a second, "nothing happens".** The turn is already running when the shot begins (cue turn4 starts before the cut): at the first frame the head is already coming round, half a cheek, hair and nose visible beyond the hood; the spine cracks round; at smile4 all the teeth.
2. **5B (from "Asleep"): "the same picture, the hand only sinks, the threat goes down instead of up".** Must be a clearly different picture that still holds BOTH: her face and the empty pillow. Nearer and lower: push about 1.55 so the pillow with its dent lies big across the lower third (the girl's hand still on it, fingers slowly closing into the cloth) and her face hangs huge over it. The grin and all the teeth STAY through "Asleep, darling."; then the lips close over the teeth and the ball of the cheek jumps out and works, big. Her head sinks a hand's width nearer over the shot. Check that her drawing is not cut off where the bigger framing shows it.
3. **9: the boy's sleeve fades out into nothing** ("a ghost or a snake"). No fade. The arm comes out of the black under the bed and has a body: dimly lit in the dark behind it his shoulder, the edge of his hair, one eye (the look of the two eyes you have at 20.9 already). Turquoise sleeve with a proper outline until the black swallows it at the bed's shadow line.
4. 8: at 16.7 the dark thing in the palm reads as a cut-off finger for too long: it may be a doubt of .3 s, then it is shadow.
5. 1: her arms are paler and plainer than n1: dark stripes on the forearms as in her other shots.

## FB: shots 13-26 (LIB/legend-tg-scene-b.mjs)
1. **14 decides whether the ending is understood, and viewers asked "is he biting it, smelling it, wiping his nose?"** Bigger (push 1.35 on his face). bite14: mouth wide open, small white teeth, the tail goes IN between them, he bites down hard: cheeks bulge, eyes squeezed shut, his whole head shakes once, the fur dents under the teeth, tail pulled taut between his fists. Hold it .5 s. Then: eyes open, he looks UP: nothing happens. Then spits hairs.
2. **18 to 20 was the slowest stretch (6 s without a word).** It is 1.5 s shorter now. 18B: she is gone fast, the door swings a little, the thread keeps running out over the boards like a fuse. 19: something in every second: pull, hand comes, tug: his head flies up, face lights. 19's framing must differ from 15 and 21 (same view): push about 1.3 to him, the bowl and the thread in his hand. 20: the two takes fast like a bird pecking.
3. 24A: the thread goes tight: make it read: it lifts off the quilt, straight as a string, trembles, points at us / the door; at snap24 the loose end whips back, her shoulders jerk, the grin.
4. 25: the bamboo with the bow must be a broken-off TWIG WITH NOBODY ON IT at first glance: bow in front, big, near the lens; behind it the empty dragged end. His eyes go from the bow to the claws.
5. 21: her hair and shawl come first as "a red cloth": faster: the grey forehead is visible .3 s after the start.
6. 16 first frame: the girl's half-shut eyes look bored: wide awake, afraid.

## FC: shots 27-38 (LIB/legend-tg-scene-c.mjs; may fix LIB/legend-tg-yard.mjs)
1. **27A: the water from the glass is a white blade** in front of the lamp (68.1 s): a clear, light-blue, curling splash with drops and one highlight, thrown at the flame; the flame shrinks and goes out in it. The viewer must see WHY it goes dark.
2. **28B: how did the tail get into her hand? Viewers guess.** Same story, a little clearer, the surprise stays: he looks at the open waiting hand, down at his foot, back at the hand; his eyes get big, then narrow (the idea); shoulder and upper arm move as his hand reaches down out of the frame; at grab28 a jerk in the shoulder, and he looks straight up at her. Shorter claws scene is fine.
3. **35 end: the coil was read as "still tied to him".** The loop lies slack and wide open on the boards, clearly EMPTY, collapsed (no round spiral), and his bare foot is OUT of it: a hand's width of moonlit floor between them; at the end the toes wiggle / the foot takes a small step away.
4. **36B: she notices and the tail is simply gone in 38.** At fall36 her hands open, the bitten tail drops out of her mouth and slides down over the quilt (3-6 frames, heavy), her mouth stays open a little, then the eyes come up. And 36 A | B: weight <= 700 KB.
5. **37: "a loose arm, not hers", and "where does he get the last peanut?"** The arm: her torn blue sleeve and a corner of the red shawl at the top edge where it comes in, stripes, elbow clearly bent over the children; palm presses flat ON the door leaf as it falls shut. At open37 the boy looks down, opens his small fist: one peanut lies in it (LIB/legend-tg-props.mjs). He looks up again. Big enough to see at 360x640: push slowly to his hand.
6. 29: the snapped bamboo on the left reads as a candle: splintered green stump, no white flame shape; the scrap of red thread stays.
7. 30: three things in the shot instead of one still pose: she skids to a stop, holds her breath, listens; crunch: the relief runs down through shoulders and knees, the sack sinks.
8. 31A: the fallen glass must be read as a glass: rim and highlight, a wet patch.
9. 33: a touch more light on teeth and cheek (mean >= 20 %).

## All
Weights <= 700 KB; mean >= 20 %; strips at 30 fps of the moves you changed; `node tools/svg2d/slicecheck.mjs` on your shots. ARM_SHORT (small children), quick takes and entries on a cue, hands at the frame edge with the arm leaving the frame, A | B cuts, running legs and the wiping hand in 14 are judged and intended: the director has written them; report only NEW kinds.

# Sol brief: Hinterkaifeck draft 2, glitch + logic check round 2 (of max 2, the last)

Animated true-crime short (SomeOnesCrime ep 1, Bavaria 1922), old hand-inked cartoon look drawn in code: flat 2D character cards in solid lit 3D sets, camera always travelling (like Rick's Clips). 1080x1920, 30 fps. The producer approved the story; now find BUGS, GLITCHES and LOGIC issues before the final render.

Files in this folder: sheet.jpg (one still per shot) and shot-S<n>.jpg (each shot at 12 fps, every frame labelled with its time in the normal-speed render; the posted video is sped up 1.15x afterwards, ignore that).

House rules (a break = a FIX): never show violence, bodies, blood or the killer (only traces: dust, bending boards, hollows, the gap, a lamp in the woods; the weapon only as a cloth-wrapped handle); captions word by word in the upper third, never over a face; no other lettering; every shot keeps moving (no locked or stopping camera); frame 0 must read in the first second (the couple in bed, boards bending, dust); never a near-black frame except the planned 1.2 s black after the barn door shuts (S18); one bright thing per night frame.

Check for: clipping/z-order errors (things drawn in front of what should cover them), cards floating or sunk in the floor, popping or flicker between frames, faces wrong (crossed eyes, missing parts, wrong colours, back of head with a face), hands/arms broken, camera passing through walls or showing outside the set, empty/unfinished set edges, captions over faces or cut off, continuity/logic (day vs night per line, who is where, snow, objects that appear/disappear, costumes changing), anything a phone viewer can't read, and anything that contradicts the narration on that shot.

ROUND 2: R1-LIST.md is your round 1 list (25 items). The builder says all 25 are fixed. First check EVERY round 1 item in the new strips and say for each: FIXED or NOT FIXED (with what is still wrong). Then list NEW problems.

## Narration with times (normal-speed render, seconds)
- L01 0.15-3.27: "Footsteps in your attic at night? Never go up alone."
- L02 3.35-4.47: "This farmer did."
- L03 4.55-7.54: "Days later, his whole family was dead."
- L04 7.79-12.35: "He didn't see anyone up there. But from up there... someone could see everything."
- L05 12.6-17.53: "This is Hinterkaifeck. A lonely farm in Bavaria, 1922."
- L06 17.78-26.62: "Six people lived here. Old Andreas, his wife, their daughter. And her two kids. Cäzilia was seven. Josef was two."
- L07 26.87-32.78: "A few days before, Andreas found tracks in the fresh snow. Coming out of the forest. Into the farm."
- L08 33.28-34.17: "None going back."
- L09 34.42-38.15: "Then the house keys disappeared. Someone broke the lock on the machine shed."
- L10 38.4-41.94: "And at night, they heard footsteps. Right above their bed."
- L11 42.19-47.1: "Andreas told people in town he was scared. They offered to help. He said no."
- L12 47.35-50.14: "Honestly? I would have left that same night."
- L13 50.39-54.53: "The next afternoon, a new maid arrived. Maria. It was her first day."
- L14 54.78-60.69: "Her sister walked her to the farm. When she left, Maria called her back. To say goodbye one more time."
- L15 61.19-62.95: "Maria had been there for a few hours."
- L16 63.2-68.36: "That night, police believe, someone lured them into the barn. One at a time."
- L17 68.61-70.03: "None of them came back out."
- L18 71.28-73.88: "That should be the end of the story. It isn't."
- L19 74.13-81.3: "The next evening, a man walking past saw smoke rising from the chimney. And in the woods nearby, a light. Like a lamp."
- L20 81.55-86.32: "Nobody answered the door. Not for the coffee sellers. Not for the postman."
- L21 86.57-93.16: "On Tuesday, a mechanic came to fix their motor. He worked there for four and a half hours. He never saw anyone."
- L22 93.66-94.88: "He never looked up."
- L23 95.13-102.09: "That afternoon, the neighbours broke in. Four of them lay in the barn, under the hay. Maria and little Josef were in the house."
- L24 102.34-105.55: "Then police climbed into the loft above the machine shed."
- L25 105.8-109.94: "In the straw, they found hollows. Like someone had been lying there."
- L26 110.19-114.4: "And two roof tiles had been pushed aside. From that gap, you could see the whole yard."
- L27 114.65-119.74: "Over a hundred people were questioned. Nobody was ever charged. So who was up there?"
- L28 119.99-124.15: "In 1923, they tore the farm down. Hidden above the stairs, they found the weapon."
- L29 124.4-127.56: "Over a hundred years later, there's still no name."
- L30 127.81-131.33: "Last night, I heard footsteps in my attic. I didn't go up."
- L31 131.58-134.22: "This morning... the hatch was open."

## Shot timing
- S1 0.00-3.20 s, lines L01-L01
- S2 3.20-4.40 s, lines L02-L02
- S3 4.40-7.64 s, lines L03-L03
- S4 7.64-12.45 s, lines L04-L04
- S5 12.45-17.63 s, lines L05-L05
- S6 17.63-23.45 s, lines L06-L06
- S7 23.45-26.72 s, lines L06-L06
- S8 26.72-32.73 s, lines L07-L07
- S9 32.73-34.27 s, lines L08-L08
- S10 34.27-38.25 s, lines L09-L09
- S11 38.25-42.04 s, lines L10-L10
- S12 42.04-47.20 s, lines L11-L11
- S13 47.20-50.24 s, lines L12-L12
- S14 50.24-54.63 s, lines L13-L13
- S15 54.63-60.69 s, lines L14-L14
- S16 60.69-63.05 s, lines L15-L15
- S17 63.05-68.46 s, lines L16-L16
- S18 68.46-71.23 s, lines L17-L17
- S19 71.23-73.98 s, lines L18-L18
- S20 73.98-81.40 s, lines L19-L19
- S21 81.40-86.42 s, lines L20-L20
- S22 86.42-93.16 s, lines L21-L21
- S23 93.16-94.98 s, lines L22-L22
- S24 94.98-102.19 s, lines L23-L23
- S25 102.19-105.65 s, lines L24-L24
- S26 105.65-110.04 s, lines L25-L25
- S27 110.04-114.50 s, lines L26-L26
- S28 114.50-119.84 s, lines L27-L27
- S29 119.84-124.25 s, lines L28-L28
- S30 124.25-127.66 s, lines L29-L29
- S31 127.66-131.43 s, lines L30-L30
- S32 131.43-134.07 s, lines L31-L31

## Answer format
Part A: `R1-<n>: FIXED` or `R1-<n>: NOT FIXED — what is still wrong — exact fix` for all 25. Part B: new items `FIX n — S<id> @ <time> s — what is wrong — the exact fix` (max 20, only worth fixing). End with exactly one line `VERDICT: PASS` or `VERDICT: FIX <n>` (n = not-fixed + new).

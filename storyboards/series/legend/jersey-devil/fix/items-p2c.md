# p2c: fix items (triage.mjs; already-decided lines left out, repeats merged)

## Sol items (BLOCKING first)
- Sol 14 VISIBLE | 54.98-55.48 | S20 | At the center of the door shot, the girl throws her arms high and wide while her body stays upright on the stool. The push and the rebar contact are hard to read. Plant her feet on the stool, lean her weight into the door and track both hands onto the bar as it seats.
- Sol 20 VISIBLE | 51-56.32 | S18, S19, S20 | The horseshoe at the top of the door is too small and still-looking for its slip and kick-induced swing to register, weakening the later removal. Use a closer insert or give its rotation a clearer silhouette against the door.
- Sol 21 VISIBLE | 53.55-54.8 | S19 | The two hooves arrive at the bright seam under the door, but the boards and seam appear unchanged when weight comes onto the door. Flex the lower boards and narrow or distort the light gap after the second hoof lands.

## Check items (fix each, or add an intended line with its why to the board's limb-warns file)
- WARN CUT_POP S19 - 53.3-53.5 s (near Sol 20): shot cut@53.3  1 frame after the cut at 53.3 s: diff 2.33 = 11.7 x (+1 more of the same)
- WARN SNAP S19 - 53.47-53.5 s (near Sol 20): shot S19  diff 1.17 = 22.1 x 0.05 (median before)
- WARN SNAP S19 - 53.8-53.83 s (near Sol 20): shot S19  diff 1.04 = 15.5 x 0.07 (median before)
- WARN ARM_POP S20 girl.L#0 54.92-54.92 s (near Sol 14): shot S20  girl.L#0  elbow moves 129.94 px in 1/12 s (limit 60)  (2 samples) (+1 more of the same)
- WARN HAND_POP S20 girl.L#0 54.92-54.92 s (near Sol 14): shot S20  girl.L#0  fingertip moves 184.26 px in 1/12 s (limit 70)  (1 sample) (+1 more of the same)
- WARN SNAP S20 - 55.67-55.73 s (near Sol 14): shot S20  diff 2.72 = 6.1 x 0.44 (median before)

## Director items
- DIRECTOR F7 (p2c, shot 19 = image I6) the hooves under the door are plain black blocks: they must read as CLOVEN goat hooves (split
  0.04 wide 0.2 deep, shine #b9b4c8 rim, fetlock hair tuft above, 70 px+ each), stepping in one then the other: through
  doorLean's own hoof drawing (Fable lib) at the gap line.
- DIRECTOR F7 note: the lib says 'Hooves in the door gap k >= 180'; GAPK in p2c is the tunable. If the cloven split still cannot read at k >= 180, write BLOCKED with numbers (Fable fixes hoofSvg).

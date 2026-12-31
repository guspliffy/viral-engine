# Kuchisake-onna: slices, board core, departures, pending design fixes (spec helper, 10 Dec 2026)

Specs: SHOT-SPEC-P1.md (rules for every shot + shots 1-12), SHOT-SPEC-P2.md (13-24), SHOT-SPEC-P3.md (25-34). Times: timing.json
(1x board clock; END 88.05 = **81.53 s posted**; all 24 lines from the final reads in vo/, re-measured 10 Dec after the L03/L16/L20/L21 re-reads).
Each slice file exports `shots = [{ shot: n, draw: (t, x) => svg }]` (the Kishi contract: draw returns the whole frame body, set +
people + creature + LK.grade/vignette/grain; the board adds the root, LK.defs() and captions). Import paths are `../../../../tools/svg2d/lib/...`.

## Slices (2-4 shots each; one owner per file)

| slice | shots | 1x | sets / libs it imports (besides LK = legend-kuchi-look, KW = legend-kuchi-world, KC = legend-kuchi-creature, stock: presets + layers (drawLayered) + actions (actor, play) + stock.mjs resetIds) |
|---|---|---|---|
| p1a | 1-3 | 0.00-6.25 | KS street, KP props (candyBag), limbs.mjs attachedArm (shot 3 mitten arm) |
| p1b | 4-6 | 6.25-12.61 | KS street, KP props (candyBag), limbs.mjs attachedArm (shot 4 arm) |
| p1c | 7-9 | 12.61-18.36 | KS street, KP props (candyBag) |
| p1d | 10-12 | 18.36-26.01 | KS street |
| p2a | 13-15 | 26.01-31.51 | KS street, KP props (candyBag) |
| p2b | 16-18 | 31.51-39.04 | KS street (16), KB box (17-18), KP props |
| p2c | 19-21 | 39.04-46.20 | KH home (19), KB box (20-21), KP props (blackPhone, calendar, candyScatter, candyBag) |
| p2d | 22-24 | 46.20-61.30 | KB box (22, 24) + KB.lane (23), KP props (candy), limbs.mjs attachedArm (24); owns `pickT` (P2 top) |
| p3a | 25-27 | 61.30-68.71 | KB.lane (25), KH home (26-27), KP props |
| p3b | 28-30 | 68.71-76.61 | KH home (28-30), KC.doorShadow |
| p3c | 31-34 | 76.61-88.05 | KH home, KC.doorShadow, KP props (candy), limbs.mjs attachedArm (32) |

Libs: KS = legend-kuchi-street.mjs,
KB = legend-kuchi-box.mjs (box() and lane()), KH = legend-kuchi-home.mjs, KP = legend-kuchi-props.mjs. No slice imports another slice
or another legend's look. Build order: p1a first (it proves the rules: frame 0, caption check, talk), then the rest in parallel.

## Board core (board.mjs; copy the Kishi board core, storyboards/series/legend/kishi/board.mjs lines 1-140, and change only this)
- DIR `storyboards/series/legend/kuchisake`; VO = `out/legend-kuchisake/vo` if it exists, else
  `/mnt/project-files/videos/folklore-legend/kuchisake/vo`; LK = legend-kuchi-look.mjs; farm name `legend-kuchisake`.
- timing.json as Kishi (shots, lines, end) PLUS `trim`: for L05 (1.20 s) and L23 (0.70 s) drop the first trim x sr samples before the
  envelope, subtract trim from every words.json time (clamp at 0), and use the trimmed duration. The mix builder cuts the same.
- LINE from vo (envelope at 30 fps, words aligned with captions.mjs align/phrases); text from lines.json `lines` (the `say` entry for
  L03 is for the voice only: the caption shows "Kuchisake-onna").
- The kit x = { u, t0, t1, shot, T, face(x, y, r), talk(id, t), word(id, w, k), wordEnd(id, w, k), LINE } exactly as Kishi.
  `talk(id, t)` is THE shared mouth driver: every on-screen speaking line moves the speaker's mouth from it (P1 rules "Mouths"):
  girl L06 (9), L09 (13), L13 (18); grandmother L14 (19), L23 (31); the woman L01 (1, mask: jaw), L05 (8, mask: jaw), L07 (11:
  face 3 -> 4 by talk), L11 (15: face 5 jaw), L15 (20: face 3 -> 4 by talk), L16 (22: jaw). Face 4 (the slit open) ONLY in L07
  and L15. Off screen / shadow / narrator lines move no mouth.
- SLICES = ["p1a","p1b","p1c","p1d","p2a","p2b","p2c","p2d","p3a","p3b","p3c"]; PARTOF(n) = n <= 12 ? 1 : n <= 24 ? 2 : 3;
  env `KUCHI_PART=1|2|3` limits TIMELINE. A missing slice renders its shots black with the shot number.
- Captions: Kishi OPT (upper third, band y 200-640, y 420, reveal), KEY = /pretty|yes|no|average|kuchisake|mouth|candy|ten|nine|
  eight|missing|1979|police|grandma|inside|door|back/i, keyColor "#ffc04a"; never over a cut after the line ends (Kishi holdEnd);
  no caption at t >= 87.45 (black).
- The end: from 87.45 the board draws a full black frame (no set, no captions) to END 88.05.
- timing.json `cues` = the sound cue list for the mix builder (SNIP, CLICK, slam_box, slam_door, coin, dial, glass_press, throw,
  candies_clatter, bar, cord_pull, click_wood, candy_in_palm, snip_far); music runs 0.00 to END (koto, shakuhachi, low strings,
  taiko on hits; never hum). Claude can't hear: Jonny judges the mix.

## Danger beats (rule 3; posted s = 1x / 1.08)
0.0 I1 bent + shears (1) · 1.5 the mask stretches (2) · 4.5 the mitten reaches (3) · 9.2 she vanishes (5) · 10.7 far snip (6) ·
11.7 the mask waiting ahead (7) · 14.1 I3 blades at her lip (8) · 15.6 shears in her POV (9) · 17.9 the hook, 18.8 I4 unmask (10-11) ·
23.8 SNIP (12) · 26.1 I5 tilt (14) · 29.2 the shadow sweeps her feet (16) · 31.4 at the corner, head tilted (17) · 35.1 / 38.9 far
snips (18-19) · 39.0 I6 grin on the glass (20) · 42.0 her head snaps to the candies (21) · 42.9-46.9 I7 kneel + count (22) · 50.3
far snip (23) · 53.2-56.6 the count, the hands (24) · 60.2 slam on "eight" (26) · 63.3 faint snip (27) · 64.9 "nine" (28) · 66.2
lamp off, 67.9 the shadow enters (29) · 69.3 I8 "One is missing." (30) · 75.4 the mitten takes the candy (32) · 78.7 I9 the bend,
80.9 SNIP, black (34). Longest gap ~4.5 s posted.

## Departures (where the header, a measured number or a hard rule beat STORY / DESIGN; each is also in its shot block)
1. Shot 1: the girl "grips her straps": no approved action; arms hang (stand).
2. Shot 1 (FABLE 13 staging): L1's pole lands at px 910-963, not 960-1010: further right puts the L1 bulb off frame at frame 0 (the blink is a frame-0 motion).
3. Shot 2: STORY's bent close-up is drawn with the proven stand yaw 0 (creature header: bend only in side views).
4. The run starts at 7.85 (7.3 posted), STORY ~6.4: the real reads of L01-L03 take 5.4 s; L04's "say she's average." plays over the run (shot 5).
5. Shot 5 is 2.41 s posted (STORY 2.6): hard rule 2 (no framing over 2.5 s posted in the first 10 s).
6. Shot 6 passes one lamp pool (L2), not two: the plan's lamps are 25 m apart.
7. Shots 10 and 14: "straightens up" happens in the cut: un-bending is side-view only, A-TALL is a front view.
8. Shot 15: "the girl slips past behind her" moves to the start of shot 16 (A-UNMASK looks up 38 deg: no ground in frame).
9. Shot 15: the confused face 5 starts on the cut (a 3 -> 5 blend passes face 4 = teeth).
10. Shot 16: the woman glides 5500 -> 5780 (no run cycle, DESIGN); she16 is her end point.
11. Shot 21: no approved throw: reach + the candies fly (DESIGN default); flight from the door crack, rest points from the lib's default origin.
12. Shots 22 / 24: count words vs the 24 f pick cycle drift up to 0.31 s; the L18 take is slow (not "faster").
13. Shot 23: R-LANE F 1150 (k ~99), not 1400 (FINDINGS K2: a run at k 120+ fails the pop gates).
14. Shot 24: C-HANDS F 3120 (FABLE staging, candy 70 px) with her hands as two attached arms (the body would sit at the lens).
15. Shots 25 / 26: neither KB.lane nor KH.home can draw the home door open: grandma's "Inside! Quick!" is heard, not seen, and the slam
    is the cut on "Eight"; KW.PUSH[26] dropped (a 1.5 s shot).
16. Shot 29: the cord pull happens on the cut (the cord end is above an elder's reach); L = KW.light(x.T) with the default pull T[29].
17. Shots 30 / 33 / 34: KC.doorShadow for all three (one silhouette), not KH.paperShadow's projection.
18. Shot 32: the girl's kneel is implied by the floor-level arm (A.kneel at k ~397 is far over the pop range).
19. Shots 19 / 31: the H-PHONE / H-GRAN placeholders replaced by computed views VH19 / VH31; shots 18 / 19 hold the receiver at the far
    ear with the hand hidden (no phone-hold action).
20. DESIGN 3 moves not used: the girl's hideFace on "Even like this?" (she is the camera in 11); the cheek swap in the last shot (the
    candy is given back in 32; her back is to us).
21. Length 81.53 s posted, under the 85-95 aim: no padding added (STORY: "If it lands under 90 s, keep it").

## Design fixes pending (design/FABLE-CHECK.md items that are not staging; the lib owners fix them in ONE batch before the slices render)
- Creature (legend-kuchi-creature.mjs): 1 face window / eyes / fringe; 2 bend (folded free arm, hanging coat front, 6 hair strands,
  hair 0.40 behind the face, both legs); 3 kneelPick pose (trunk 38, head over the knee, hair, shears clear); 4 cuffs, pumps, buttons,
  high neck; 5 low carry clear of the far hand; 6 stretch line, slit to the ears, confused eyes; 7 doorShadow / shadow shapes (no
  hanging arm, fringe corner, shears 1.3 x, open drawn 70, ground shears attached).
- Stock (layers.mjs / presets.mjs girl-school): 8 the hat (cloth, not a helmet); 9 bob over both ears + the cheek bump; 10 sailor
  collar, A-line pleated skirt, backpack 0.5 hh.
- Sets: 11 the threat / calm palette columns (legend-kuchi-look.mjs); 12 cones and pools as trapezoids / ground ellipses (street, box,
  home); 13 the A-SIDE backdrop (windows, eave, camellia; band contrast); 14 low-angle skies (wires, L3, eave, moon, clouds); 15 home
  warmth + tansu / vase / tatami borders / basket, box colours + kick panel, crossarm stub, vending / dagashi side faces.
- Not in FABLE-CHECK, found here: a door-slide state for the home front door in KB.lane and KH.home (and a 3-frame slam shake), so
  shots 25 / 26 can show grandma opening it (Departure 15 stands until then).

## Director decisions open
1. Shot 27 (STORY calm beat) carries a faint snip_far at 68.40 to meet rule 3; drop it for a pure calm.
2. Shot 22: if the kneelPick dip fails the gates, FABLE 3 staging (rest pose in C-KNEEL, pinches only in C-HANDS) applies.
3. 81.5 s posted: accept, or ask for slower holds (none planned).

## Director answers (10 Dec, before the slices)
1. Shot 27: KEEP the faint snip_far at 68.40 (rule 3 beats a pure calm). 2. Shot 22: yes, FABLE 3 staging applies if the dip fails.
3. Length 81.5 s posted: accepted (story lock says keep under 90).
4. Departure 15 is LIFTED: KB.lane() gets o.homeDoor 0..1 (right leaf slides left) + at.homeDoorIn / at.homeSill; KH.home() gets
   o.slam (s since the slam, 3-frame leaf shake). Shot 25 (p3a): homeDoor 0 -> 1 over 0.35 s from 63.55 (smoothstep); the grandmother
   (granny-kappogi, actor dir 1, yaw 0 facing camera) stands at at.homeDoorIn from 63.55, A.reach on "Quick." (64.12) toward the girl;
   the girl: run as specified to the sill (63.90), then instead of the paper reach she keeps jogging IN through the opening 64.15-64.85
   (feet past the sill = drawn under the leaf edge; draw her after the set back layer, before front), gone by 64.85; homeDoor stays 1.
   Shot 26 (p3a): o.slam = t - 65.05 (the slam on "Eight" at the cut). Everything else in 25/26 as specified.

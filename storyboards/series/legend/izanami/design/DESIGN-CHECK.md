# Izanami: the one design check (C1, 22 Dec 2026)
All parts were put together in 11 views, first with the plan's own numbers, then with the fixes below in a scratch copy. SHEETS = /mnt/project-files/videos/folklore-legend/izanami/sheets.
- Pictures (fixes applied): SHEETS/check-all.jpg, check-<view>.jpg, beside the keys: check-kiss-vs-key.jpg, check-shell-vs-key.jpg, check-facegap-vs-key.jpg.
- **SHEETS/check-fixes.patch = every [tested] library fix of H1, H3, M1-M4, Z1-Z3, P3 as one diff**: `git apply` from the repo root (applies clean on d8bed87a). Not in it: H2, H4, P1, P2.
- SHEETS/check-states.mjs = the working call of every view in the table (needs check-states0.mjs, check-comp.mjs; their paths point to /tmp/iz-C1). Scene code can start from it.

Order of work: H1, H2, M1, Z1, P1, M2, Z2, P2, Z3, then the LATER ones. CAST = tools/svg2d/lib/folklore/cast.

## H: iz-hag, iz-hag-crowd
**H1 BLOCKING [tested]: her hair is black wires; at phone size there is no white shape and the skull looks bald.** `iz-hag.mjs`, `hagHead`:
- strands: default N 13 -> 11 (lod 5 -> 6); width `lerp(.034,.066)` -> `lerp(.085,.15)`, lod factor 1.7 -> 1.35, strays .02 -> .03 and 4 -> 2 of them; width profile .9 / 1 / .86 / .5 / .1; colour hhairL, 16 % hhair.
- `dr()`: one ink pass (W * 2) round ALL strands together, then a scalp cap (quads between neighbouring strands, hhair), then the fills with a thin hhairD edge. No ink round a single strand.
- Head strip of 10 steps (yaw -50..4, roll -26..1): no pop. KISS 402 KB against 390.

**H2 BLOCKING [tested]: KISS is not the key yet.** Her head looks 2/3 of his, her body crowds the edge, the grey hand hides his mouth, so love reads as fear. Fix by numbers (table) and by the DRAW ORDER: her back + front, then him, then her arm, then his hands. Her hair then falls behind his face. Put these numbers into `IP.VIEWS.KISS` (him, hag, lips, hagWristFrom) so that shots 1 and 36 share them.

**H3 LATER [tested]: half the crowd is bald, worst in "pour" (20) and "bow" (24).** `iz-hag-crowd.mjs`, `who()`: `bald: 0`. Crowds then cost 157-285 KB (with H1). Still bare: the brow of those on the ceiling and the sides of the bowed heads; keep both small or in the dark.

**H4 LATER [untested]: her elbow in KISS is a pale ball, like a hinge.** `hagArm`: knob `.088, .07` -> `.07, .06`, and drop the hskinL blob on it (or lower its opacity .7 -> .25).

## M: iz-him, iz-hands, iz-held
**M1 BLOCKING [tested]: he is polite where he must adore, and sulky where he must grieve.** `HIM_EXPR`, change only these fields:
- bliss: bi .06, by .05, bo -.012, lid 1.06, low .3, sm .055, op .5, te .9, wd 1.12, ch .9
- down: bi .085, by .02, bo -.03, lid .66, sm -.014, wd .7, bl .5, brim 1
- shame: bi .095, by .02, bo -.04, fur .25, lid .55, low .16, sm -.022, op .12
- For shots 26-28 always give `look: [-.35..-.6, 1]`: without it he looks sideways AT her, with contempt. In WAVE use "sink", not "neutral" (neutral in profile looks angry).

**M2 BLOCKING [tested]: the comb is an elf ear.** `himHead`, front views: near `combAt(lnX + .03 + .02 * (1 - nv), -.245, -20 + 8 * nv, .27)`, far `combAt(lfX - .05, -.235, 20, .27)`. It stands above the ear, all teeth seen. For 9B / 9C (yaw -20) give `comb: { teeth: 8, side: "far" }`, or it jumps to his other ear after 9A.

**M3 LATER [tested]: green beads on his back.** `him`, `beads`: for `rear` the list of positions is `[]`; the cord stays.

**M4 LATER [tested]: his tunic is grey in BLUE; the key's cream makes him the warm spot of frame 0.** `legend-iz-look.mjs` TABLE, blue column only: tunic #efe0bd, tunicD #a898ae, tunicL #fbf1d6. (KISS mean luminance: 36 % with the plan's numbers, 44 % with all fixes; the floor is 28 %.)

## Z: iz-izanami, iz-snake
**Z1 BLOCKING [tested]: the lightnings' heads come off their necks when they look at him (19, 23), and they are thin.** `iz-snake.mjs`, `snake`: after `ang` is known add 3 neck nodes that bend from the body's direction to the head's (length .62 W each, faded in with the size of the turn, so nothing pops); head outline's neck .36 -> .46; eye diamonds about 60 % of their size (now they read as cut glass). `iz-izanami.mjs`, tall: `w: .17` -> `.25`.

**Z2 BLOCKING [tested]: asleep it is a letter G, the hole is small and tidy, and the laugh lines age her.** `izHead`:
- hole: `lerp(cx, a, f * 1.06), lerp(cy, b, f * 1.32)`.
- sleeper: 2.36 turns, `rr = .012 + .122 * q ** .8`, start 1.9, height x 1.42, seg .036 k, amp .12: a coil that fills the night.
- laugh lines beside the mouth off (`e.ck > .3` loop in `mouth()`). She reads as young as in the key.
- Still below the key: the hole's edge is neat; the key's is torn wider at the brow.

**Z3 BLOCKING [tested]: in 16 the sleeve is a dome that stands by itself.** `izanami("sleeve")`: before its `darkBody` draw her left hand on the hem: `HA.hand("fist", { at B(.40 + dx, .25 + dy + q), ang 196, side 1, size "woman", cord false, stub .1, light: li })`. Start at `sink: .3`.

## P: places, plan, light
**P1 BLOCKING [tested in the scene]: reachOut (27, 28B) paints a black slab over the sunlit rock left of the gap.** Its `hands` hold her dark side too. Clip `hands` to the gap's path PLUS a rect from `P.at("gapR")[0] - 40` to the right edge. Never draw them unclipped.

**P2 BLOCKING [tested in the scene]: in TALL the pool's dark layer lies on her face; the goddess is the dimmest thing.** Order for shot 19: back, L.floor, mid, L.dark, THEN Izanami, him, flame, then front, L.screen.

**P3 LATER [tested]: petals land on noses and in her open palm.** `mouth()` takes `avoid: [[x, y, r], ...]` and hands it to `petalsIn`, which skips them. Give both heads and the hand.

## The director's notes: where I differ
- **Slab without diamonds: leave it.** DESIGN.md ("text wins") says "no carved pattern on the slab"; the plain door also keeps the eye on the kiss.
- **BLUE rock flatter than the key: true, but no fix.** At phone size the calm rock is what lets the white hair and the two faces read.
- Everything else: agreed, and in the list.

## What is already good
WAVE, SCREAM and COMES are frightening as they are; robe, peach tree and hall are at the key's level; his hands are simple everywhere. Phone test at 180 px wide: tender man, grey claws, teeth, at once.

## Numbers that worked (screen px, 1080 x 1920; start from these)
| view | him | her / the hag | hands, flame, order |
|---|---|---|---|
| KISS 1, 36 | kiss, x 265 y 1120 k 440; yaw 42 pitch -14 roll -13, look [.45, 0], bliss, tears .8 | hag KISS x 610 y 700 k 640; yaw -34 pitch 14 roll -26, held | her armR.to = his at.mouth + [.25 k, .23 k], given, ang 203, size .8, elbow [985, 1520]. His armR.to [440, 1600], kissHold, ang -52; armL as the pose has it. Order: H2 |
| WAVE 3 | bust, x 140 y 1330 k 660; yaw 78, sink, blink 0, no arms | hag LOOM x 700 y 745 k 900; yaw -34 roll -14, held | armR.to [600, 1330], wave. Her head, him, her hand |
| SCREAM 11A | bust, x 130 y 1480 k 520; yaw 88 roll -12, recoil | hag GAPE x 590 y 800 k 880; yaw -8, scream, strays 0 | tooth x 480 y 1560 size 130 len .8, flame 130 on its tip |
| HANDS.A 14A | take, x 215 y 730 k 360; yaw 50, longing, tears .3 | turnedAway x 830 y 640 k 350, smile | his armR.to [350, 1250], open, ang -12, z split; his armL.grip [480, 1000], pinch, holds the tooth (size 80). Her armR.to [600, 1170], relax. Pool at 480, 960. Order: her back + front, his back, tooth, his front, her hands, his hands |
| TURN 16 | - | sleeve x 560 y 860 k 620; yaw 22, plead, tear .4, sink .3 | light from [860, 1330] |
| SHELL 17 | - | bust x 560 y 880 k 780; yaw 0, smile; asleep, then snake { wake 1, out 1 } | light from [300, 1480] |
| TALL 19 | stand, headAt [225, 1610] k 170, yaw 160, armR.grip [350, 1600], pinch | tall x 570 y 1800 k 190; stand 1, snakes 1, look [230, 1500]; head cold, look [-.4, .7] | flame 350, 1585 size 70; pool 350, 1500 r 640. Order: P2 |
| FACEGAP 26 | lookDown x 880 y 760 k 400; yaw -46 pitch 24, down, look [-.35, 1], tears .4, vine false, teeth 8 | inGap x 372 y 800 k 540; yaw 20, tender, look [.5, 0] | avoid [440, 800, 330], [880, 760, 260] |
| OPENHAND 27 | lookDown x 910 y 600 k 430; yaw -48 pitch 26, shame, look [-.6, 1], tears .6, vine false, teeth 8 | reachOut x 225 y 700 k 440, out 1; yaw 25, ask, look [.6, 0] | armR.to [440, 1190], offer. His sleeve starts where her fingertips end: do not move him left. Clip: P1 |
| COMES 35 | HA.limb offer, from [-260, 1180] to [330, 1180], ang -4, k 640, man, tunic, cord | hag REACH root [1330, 620] k 640; armR.to [560, 1090], laid, ang 172, side -1, elbow [1120, 900] | his under + sleeve, her arm, his thumb (over). Tooth 660, 1560 size 170 len .4, light and pool at [660, 1480]: the flame stands under the hands, near the claws that pinch it |

Only stills were judged, apart from the head and snake strip: the composers check motion at 12 fps. The gates were not run on the patched libs.

DESIGN: FIX 14

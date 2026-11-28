# The Sandman: shot list (H1 + E1, Jonny's pick 28 Nov 2026 15:59 Berlin)

STUDY-RULES TRIAL (saves + Ray William Johnson study, 28 Nov): hook = place + trigger + forbidden command about your own
body/bed tonight, the tell on frame 0; name by ~6 s; lore ending in one survival rule by ~30 s; one eyewitness night
(the boy WANTS to see him, Oma gives the rule, he breaks it); one foreshadow (L11) + one "until" false ending (L19);
the opening thing (sand) comes back home; last line present tense "tonight"; fast cut; one honest aside from the kid (L16).

Lines: `lines.json` (N = the boy grown up, first person; K = the boy at ten; G = Oma; S = the Sandman's one whisper).
Voices read by tools/svg2d/read-lines.py into out/legend-sandman/vo. Voice-led timing like kelpie/kp.mjs: each line
starts after the previous line's last sound + a gap (0.15-0.35 s in a scene, 0.4-0.6 s on a scene change).
Design: tools/svg2d/lib/legend-sandman.mjs (SM, Fable 5.2) + tools/svg2d/lib/legend-hesse.mjs (room() = Oma's
cottage bedroom, beds, lamp, dark) + tools/svg2d/lib/legend.mjs (L.kid = the boy, L.keeper = Oma).
Rules: no opening banner, no lettering except the subtitles; subtitles word by word, upper third, 74 px (captions.mjs
defaults), never over faces or eyes; new picture about every 3 s (cuts on word times, slow push/pull on held poses, one
moving part per shot); music from 0.0; end hard on the last word of L26 (+0.4 s), no cut back to frame 0. No gore:
the eyes in the lore are drawn as two glowing marbles leaving the head in a nanny's-tale silhouette style, never wounds.
No foreground grass/branch overlay. One export, with subtitles. Add probe(t) for tools/svg2d/framecheck.mjs.

| # | Lines | Picture | Sound |
|---|---|---|---|
| 1 | (0.0) L01 | FRAME 0: dark bedroom, a thin stream of glowing gold sand trickles through a keyhole and drifts onto a pillow beside a sleeping child's CLOSED eyes (SM.pillowClose); sand = brightest thing; slow push-in | music box motif from 0.0, sand hiss |
| 2 | L02 | CLOSE the closed eyelids, grains landing on the lashes, one lid twitches | low string under |
| 3 | L03 "der Sandmann" | The Sandman revealed as a silhouette at the top of a dark staircase, tall, long grey coat, sack over shoulder (SM.sandman on SM.stairs, moon window behind) | one heavy step |
| 4 | L03 "...on the stairs" | LOW angle: his big boot on a wooden step, sand spilling from the sack's seam | step, creak |
| 5 | L04 | NANNY'S-TALE LORE (SM.tale style: paper-silhouette panels, warm candle colour): he throws a handful of sand at a child in bed who won't sleep; two glowing marbles pop out and fly into his open sack (no wounds) | whoosh, soft pop x2 |
| 6 | L05 | Lore: he climbs a ladder of moonlight to the half moon; a nest on the moon with owl-beaked children reaching up, beaks open (SM.moonNest) | owl hoots, eerie |
| 7 | L06 | Lore: an old nanny with a candle at a child's bedside, telling the story; the boy's wide eyes (period 1816 room, SM.nanny) | quill scratch? no: candle hiss |
| 8 | L07 | CLOSE a child squeezing eyes shut while sand pours over the face; sand stops (the survival rule) | music drops to one note |
| 9 | L08 | WARM: Oma's cottage at night (snow, window light), then inside: L.kid in bed under a big feather duvet, wide awake, grinning (hesse room, lamp 1) | music warms, clock tick |
| 10 | L09 | MED L.kid sitting up, curious | |
| 11 | L10 | MED L.keeper (Oma) at the bed with the candle jar, stern, finger raised | |
| 12 | L11 | L.kid alone, lamp out (room dark 0.6), eyes open in the dark, peeking at the door | tick, music thins |
| 13 | L12 | The cuckoo/wall clock strikes nine (no numbers on screen: hands at 9, natural counter), then the door from the bed, light line under it, shadow of feet passing | 9 chimes cut short, heavy steps |
| 14 | L13 | LOW CLOSE the door gap: glowing sand hisses in under the door, curling across the floorboards toward the bed (SM.sandFlow) | sand hiss rising |
| 15 | L14 | CLOSE L.kid, one eye opening a crack (whisper) | |
| 16 | L15 | POV through lashes: the door ajar, the Sandman's tall grey shape in the doorway, the SACK on his back MOVES (bulges) | music OUT, one bulge sound |
| 17 | L16 | CLOSE L.kid frozen stiff, eyes now squeezed shut (honest aside, slightly lighter beat) | |
| 18 | L17 | Black-ish frame with the kid's closed eyes; steps fade (sound-led); then empty doorway, door closing | steps away, silence |
| 19 | L18 | L.kid's face relaxes, a breath out; room calm, moon on the duvet | relief tone (false ending) |
| 20 | L19 "Until" | HARD: the sack thumps down on the floor right beside the bed, filling frame bottom; sand puffs | thump, music hits |
| 21 | L20 | EXTREME CLOSE the kid's closed eyes, sand on the lids; a long cold grey thumb comes in from frame edge and presses at a lid (SM.thumb) | low strings, sand grit |
| 22 | L21 | CLOSE the Sandman's face at the kid's ear, in shadow, only a grey cheek, long nose and one pale eye catching moonlight, lips whispering | whisper, all else near silent |
| 23 | L22 | Oma bursts in at the far door with the candle jar, light floods (room lamp up) | door bang |
| 24 | L23 | CLOSE kid's eyes squeezed shut, tears/grit; the thumb pulls away into dark | music falls away |
| 25 | L24 | MORNING (cold dawn, hesse room mood up): pillow with a ring of sand; then the blanket beside the bed with two knee dents | birds, calm uneasy |
| 26 | L25 | NOW: a grown man's bathroom/bedroom mirror, he rubs sand from the corner of his eye, looks at the grains on his fingertip (SM.grownUp) | morning hush |
| 27 | L26 | Night, his own modern flat: his bedroom door, a line of light under it; on the last word one glowing grain rolls in under the door. HARD CUT +0.4 s | one heavy step after the last word, then cut |

## Draft 3 (Sol check r1, 19 items)

Shot ids are now: 1 2 3 4 5 6a 6b 6c 7 8 9a 9b 10 11a 11b 12 13a 13b 14 15 16 17 18a 18b 19 20 21 22 23 24 25a 25b 26 27 (34 shots).
6a = the sack on the ladder (marbles glowing in its lip), 6b = rung-by-rung climb, 6c = push into the nest on "his children" (crooked beaks);
11a = Oma with the lit candle jar in frame, 11b = tighter on "eyes shut"; 13a = the clock close-up (hands at nine, hatch + bird), 13b = back to the door.
Lines, voices, timing, music and subtitle text are unchanged; the hard end is the last sound of L26 + 0.40 s (DUR).

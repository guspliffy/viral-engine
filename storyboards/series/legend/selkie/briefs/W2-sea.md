# W2: the bay by night and the living seals
stage: design
Read whole: CLIP/briefs/COMMON.md, CLIP/SHOT-SPEC.md. Look at ref/key-I8.jpg, selkie-sheet.jpg (bottom right). LIB/legend-lusca-sea.mjs header: moving night water that Jonny liked (take ways, not its place).
WHY: they wait every night, they look at the girl, and at the end there is a gap for her. They must read as people under water, not as zoo animals.
OWN: CAST/sk-seals.mjs, LIB/legend-sk-sea.mjs, LIB/legend-sk-sea-proof.mjs.
BUILD
1. **sealHead(o)**: COMMON's head contract, a living grey seal seen by night, too human: narrow long head, brow with deep-set dark eyes (one light point), high cheekbones, wet dark fur, few whiskers, weed as hair on some; mouth a little open with small uneven teeth, never a dog's smile; yaw -90..90 (dead even turns), variants by `seed` (old, scarred, thin, young: no two alike), `gape` 0..1 (14: the cry), `press` 0..1 (nose flat on glass, breath fog patch in `front`), k 60 .. 350. Neck into water: ripple rings in `front`. The key's faces are too cute: less round, eyes deeper.
2. **sea(view, t, o)** -> { back, water, front, light, at, wl(x) }:
   - **RING** (27, key-I8): moon FLAT and hand-cut (key's is a photo) with halo, violet sky, cliffs, the one cottage with a dark window, glitter road, eleven heads in a ring (sealHead, near ones k ~200), the black hole of still water, the gap in front, foam and stones at the bottom edge; `room` 0..1 the two at the gap move aside; heads rise and sink with the swell; `look` all at us.
   - **WIN** (9a small, 9b big, inside a window outline given by the caller): bay, moon, the seven heads of SP.VIEWS.WINDOW, `turn` 0..1 = all together from the left to us; small version for DOORWIN.
   - **GLASS** (14a): three faces right behind the pane (k 330), night behind, breath, wet noses; the right one cries.
   - **SURF** (21b): beach, breaking wave, foam; a grey back (path given or own simple one, u 0..1) goes in and foam closes.
   - **DEEP** (28, 29): open bay at eye level, swell in front of and behind two people: { back } sky, moon road, five heads closer than before (o.heads), { front } the near water that covers bodies from waterY down (transparent edge, rings round them), `rise` px.
   - **OVER** (29): the wave line that climbs over the lens u 0..1: below it green-dark under-water colour, foam lip on top.
   - **MOON** (30): under water, straight up: the wobbling moon as broken rings, light net, dark round bodies with flippers circling slowly across it (n = 11 + one long one that comes last), light level 0..1; no bubbles.
   - **doorSeals(u)** (21a): two dark bodies push in through the broken door (k 200, silhouettes with wet rims).
   Water moves in every frame; a pure function of t.
DONE WHEN: sheets seals.jpg (yaws, variants, gape, press, beside the sheet's three heads), sea-views.jpg (all views), sea-key.jpg (RING beside key-I8), sea-strip.jpg (12 fps: the turn in WIN; MOON). RING <= 350 KB, others <= 220 KB.
A usage header per file: the scene writers use ONLY it. OUT OF SCOPE: Mom's skin (W1), people, the room, shots.

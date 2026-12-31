# The Villisca axe murders, rough draft 1: shot list + design brief (1 Dec 2026)

SomeOnesCrime. Villisca, Iowa, night of 9-10 June 1912. Script: lines.json (L01-L30, N narrator only, ~300 words, ~100 s posted; Jonny 1 Dec: aim 90-120 s, interesting all the way). Story + music
map + fact guard: project files videos/old-cartoon/crime-villisca/options-v1.md. Timeline is built at voice speed
(voices read x1.15); the finished video is posted at 1.05x. Hook trial C1: until 10 s posted (~10.5 s timeline) the
picture never leaves the Moore house on the murder night; new angle every <= 2.5 s posted; real action in every shot.
The killings are clear by ~5 s (L03-L04 over the sleeping children).

DESIGN: Opus design trial + the first real test of docs/rules/design-guide.md (Jonny 1 Dec). The Opus designer works
from docs/rules/design-brief.md + docs/rules/design-guide.md (Part A in its order of work, A0), Fable 5.2 reviews the
sheets before anything is built. Pass mark for the guide: Fable round 1 <= 7 fixes and no second round.
Jonny's words: "as realistic in their style as possible", "their shouldnt be weird looking scenes", "they should look
appealing", "give it all for the love of the detail". Bar sheets: The Watcher design-sheet-v3, the walls design-sheet-v3,
Sodder design-sheet-v2, Phantom Barber design-sheet-v4, Axeman v5 (branch crime-axeman, tools/svg2d/lib/crime-axeman.mjs:
its 1919 people, profile/three-quarter rig for seated + standing people, kero lamp, wall clock, axe; copy what fits
into crime-villisca.mjs, never import from the unmerged branch).

## Standing notes the design must answer
- APPEALING + REALISTIC WITHIN THE STYLE: believable 1912 small-town Midwest people (steady head/body ratio, real limb
  lengths, real elbows/knees), appealing faces with clear eyes and a real expression; real rooms at true scale with
  contact shadows; motivated light (moon, kerosene lamp, church oil lamps, dawn). Nothing stretched, boxy, melted,
  floating, cut off. Profile / three-quarter views for seated and walking people (Axeman Sol r1+r2: frontal-only rigs
  read stiff).
- SIMPLE HANDS (Jonny 1 Dec): one clean silhouette, clear thumb, no knuckle lines or nails (limbs.mjs look 'simple').
- CHARACTERS ACT in every shot (breath, blinks, eye darts, sleep shifts, hair/nightgown/curtain sway, hands working).
  Sleeping kids breathe (quilt rises), one turns over. Frame 0 moves within 0.3 s. Heads always on necks.
- NIGHT = deep blue-teal with warm lamp pools, faces readable at phone size, never near-black.
- NO GORE, EVER: no blow shown, no blood on people or beds; the bowl of "bloody water" is a dark rust-red liquid in a
  white enamel basin (only colour, no splashes). The axe is seen leaning, never raised at a person, never with blood.
  Children are never threatened on screen: the killer is never in the same frame as a waking or moving child. Covered
  faces = a sheet / a dress laid over a pillow shape, soft cloth, nothing showing.
- THE KILLER is never given a face or a clear body: a dark shape, a boot, a gloved simple hand, a shadow on a wall, a
  sliver in a mirror. Scary by stillness and closeness.
- NO LETTERING anywhere (signs, hymn boards, papers: scribble or nothing).
- Captions are drawn by the board (upper third, y ~330); keep faces out of y 250-450 where possible.

## Look
Old hand-inked cartoon cel in solid lit 3D sets (oldcel kit + oldcel3d + lit-room kit crime-hk-rooms.mjs), like The
Watcher, the walls, Sodder, Axeman. Small-town Iowa 1912: a white clapboard two-storey frame house with a front porch,
lace curtains, flowered wallpaper, pine floorboards, rag rugs, iron and brass beds, quilts; June night, crickets,
blue moonlight, warm amber kerosene lamps. The church = warm oil-lamp gold with paper-fan flutter. Morning = pale
milky June sun, washed-out green yard. Today (L24-L25) = dusk, the same house with a lit upstairs window, then a cool
modern bedroom ceiling.

## Sets + props (NEW, Opus design; reuse oldcel/rooms kit pieces and Axeman/Sodder props where they fit)
1. THE ATTIC (hero, frame 0): low pitched rafters, rough unfinished floorboards with finger-wide gaps, warm lamplight
   coming UP through the gaps in thin stripes and lighting dust; a hatch (square lid) in the floor; a crate, an old
   trunk, a dress form under a sheet (wrong-thing candidate), roof nails through the boards. The figure: only a heavy
   work boot on the boards and the cigarette ember (picture only, no claim) glowing in the dark above it.
2. THE CHILDREN'S ROOM (upstairs): two narrow iron beds with quilts, four kids asleep (two boys in one bed, a boy and a
   girl in the other; ages 5-11), a small chair with folded Sunday clothes, a window with lace curtain and moonlight,
   a ceiling with the closet door ajar to the attic hatch.
3. THE PARENTS' ROOM (upstairs): brass bed, a DRESSER WITH A TALL MIRROR (hero of L06), a kerosene lamp on it (L05:
   chimney lifted, wick down to a blue bead), a washstand with a pitcher, a wardrobe, the father's shoes by the bed.
4. THE DOWNSTAIRS BEDROOM: one small bed, the two Stillinger girls (about 12 and 8) asleep side by side; later (L16,
   L19) the same room in morning light: the bed with two soft shapes under a sheet, THE AXE leaning against the bed's
   foot, a wrapped SLAB OF BACON in a cloth on the floor beside it.
5. THE KITCHEN: a table with a checked oilcloth, a plate of untouched food (bread, cold meat), a white enamel basin of
   dark rust-red water (L18), a wood cookstove (cold, no fire, L13), a pump sink, a calendar (no lettering).
6. THE FRONT DOOR + HALL from inside: a mirror on the hall wall covered with a coat; parlor beyond with an organ, a
   family photo on the wall.
7. THE HOUSE EXTERIOR: white clapboard two-storey house, front porch with posts, a picket fence, a big elm, a plank
   sidewalk; night (L08, one upstairs window dims; L11 the family arrives with a lantern), morning (L13-L14 the
   neighbor), crowded day (L20), dusk today (L24, porch light, a lit upstairs window).
8. THE CHURCH: small Presbyterian church interior, oil lamps on brackets, wooden pews, a reed organ, children in Sunday
   white in a row singing, parents in pews, THE PREACHER in the back row (plant for L21: a small, thin man, dark suit,
   watching the family, NOT menacing, just there).
9. THE NEIGHBOR'S YARD: laundry line with sheets, a basket, the Moore house seen over the fence, still, blinds drawn.
10. THE RAILWAY DEPOT at dawn: a small wooden depot, a steam train pulling out, the preacher's shape at a window.
11. CONFESSION + COURT (L22-L23): a table in lamplight with his hands and a paper (no text), then a courthouse door
    opening into daylight as he walks out.
12. TODAY (L30): a plain modern bedroom ceiling from the pillow (smooth white ceiling, a ceiling light, a loft hatch),
    cool blue night; the hatch.

13. MAIN STREET 1912 day (L24-L25): plank sidewalks, a big brick general store and a smaller hardware store, hitching posts, a buggy.
14. KANSAS BEDROOM (L26) + NIGHT RAILROAD (L27) + DEPOT PLATFORM at night (L28): reuse the depot of set 10 at night.

## People (1912)
- THE MOORE FAMILY: JOSIAH (43, hardware merchant, moustache, Sunday suit at church, nightshirt), SARAH (39, hair up,
  high-collared Sunday dress, later a nightgown), HERMAN (11), KATHERINE (10, long hair, ribbon), BOYD (7), PAUL (5).
- LENA (12) + INA (8) STILLINGER, friends from a farm, white Sunday dresses, then nightgowns, braids.
- MARY PECKHAM, the neighbor (60s, apron, grey bun, sleeves rolled).
- ROSS MOORE, Josiah's brother (40s, moustache, work clothes, a key).
- HANK HORTON, the town marshal (badge, waistcoat, hat, boots).
- THE PREACHER, Rev. Kelly (35, small, thin, big ears, dark suit, odd stillness; never shown doing violence).
- FRANK JONES, the state senator (60s, portly, good suit, watch chain, white moustache).
- TOWNSPEOPLE (crowd, mid-ground, simpler), A VISITOR today (L24, small in the lit window).
- THE KILLER: no face, no body read (boot, gloved hand, shadow, mirror sliver).

## Shots (line -> set -> camera -> action)
| # | Lines | Set | Camera | Action / danger |
|---|---|---|---|---|
| S01a | L01 | attic | low across the boards, slow push | FRAME 0: dark attic, the ember glows brighter at 0.2 s (an inhale), smoke curls; beside it a work boot shifts weight; lamplight stripes come up through the board gaps, dust drifting in them |
| S01b | L02 first half | attic -> through a gap, looking down | top-down through the gap, push | below: the mother tucks a quilt round the youngest boy, the lamp on the chair; she kisses his head |
| S02a | L02 second half | attic | close on the boards | the lamplight under the gaps goes out (the lamp below blown out); only moonlight; the boot stays |
| S03a | L03 | children's room | slow glide over the beds | four kids asleep in moonlight, breathing; one turns over |
| S03b | L04 | downstairs bedroom | slow push | the two little girls asleep side by side, braids on the pillow; the door behind them stands open on the dark hall |
| S04a | L05 first half | children's room ceiling, closet | low angle up | the attic hatch in the closet ceiling lifts a crack, darkness above |
| S04b | L05 second half | parents' room | close insert | a gloved simple hand lifts the glass chimney off the lamp, turns the wick down to a blue bead; the room sinks into blue |
| S05 | L06 | parents' room | push on the dresser mirror | a dress is thrown over the mirror; for 3-4 frames before it lands, the mirror shows a dark shape (no face) |
| S06 | L07 | children's room | very slow push, silence | a sheet slides up over a pillow shape (only the cloth moves, nothing shows) |
| S07 | L08 | exterior night | slow push from the plank sidewalk | the house under the elm, crickets; the one faintly lit upstairs window dims to dark (same night, cut TO the threat place) |
| S08 | L09 | church | glide along the row | CALM: the kids sing in their white Sunday clothes, oil lamps flutter, paper fans; the mother smiles; in the back row the preacher watches (plant) |
| S09 | L10 | church, after | two-shot | Lena + Ina tug Sarah's sleeve, she laughs and nods yes |
| S10a | L11 first half | exterior night, the street | tracking with them | the family + the two girls walk home on the plank sidewalk with a lantern, a sleepy kid carried |
| S10b | L11 second half | front door from inside | close | the father turns the key, slides the bolt; the camera tilts up the stairs to the dark landing |
| S11 | L12 | attic | low, still | the boot on the boards; the ember glows once (rehook) |
| S12 | L13 | exterior morning, from the neighbor's yard | slow push over the laundry line | CREEPY CALM: sun, birds; the Moore house still, blinds down, no smoke from the chimney, toys in the yard untouched; the neighbor lowers a sheet and stares |
| S13 | L14 | the front porch | close then reverse | her fist knocks three times; the drawn blind; she steps back, hand at her mouth |
| S14 | L15 | front door from inside | low, push | the key turns, the door swings into the dim hall; the mirror there is covered with a coat |
| S15a | L16 first half | downstairs bedroom doorway | on Ross | his face freezes in the doorway, his hat slips from his hand |
| S15b | L16 second half | downstairs bedroom, reverse | slow push | the bed: two small shapes under a sheet in pale light, the axe leaning at the foot (no blood) |
| S16 | L17 | the stairs | low from the bottom step | the marshal's boots climb, his hand on the rail; the upstairs door ajar, a covered mirror glimpsed |
| S17 | L18 | kitchen | slow push across the table | the untouched plate, then the enamel basin of dark rust-red water, one drip from the rim |
| S18 | L19 | downstairs bedroom floor | low close | the wrapped slab of bacon on the floor beside the axe head; a fly |
| S19 | L20 | exterior day | wide-ish glide | crowds on the lawn and the porch, men squeezing in through the door, boots on the porch; the marshal shouting |
| S20a | L21 first half | church (memory of S08) | push on the back row | the preacher in the back row, eyes on the family |
| S20b | L21 second half | depot at dawn | glide | the steam train pulls out, his small shape at a window |
| S21 | L22 | a table in lamplight | push | his hands on a paper (no text), a pen; then he pushes it away and shakes his head |
| S22 | L23 | courthouse door | from inside | the doors open on daylight, he walks out small into the light |
| S23a | L24 | church -> a store front (1912 main street, day) | glide | memory flash of the senator: a well-fed man in a good suit and watch chain on the steps of a big brick store, looking down the street at a smaller hardware store (no lettering) |
| S23b | L25 | main street, day | push | townspeople split into two knots arguing on the plank sidewalk, a man pokes another's chest; the senator turns away |
| S24 | L26 | a Kansas farmhouse bedroom at night | slow push | REHOOK: a different bed, a lamp turned low, a dress over a mirror (the same sign), no people visible; then outside, a railroad track in moonlight |
| S25 | L27 | night prairie from above a railroad line | travelling shot | a steam train at night passing small towns, each a few lit windows that go dark one after another |
| S26 | L28 | a small-town depot platform at night | low, still | the train stops; a heavy boot steps down onto the planks (the attic boot); the train pulls away, the boot stays |
| S27 | L29 | exterior dusk today | slow push | the same house today, porch light on, a lit upstairs window, a visitor's silhouette passing |
| S28 | L30 | modern bedroom ceiling | from the pillow, very slow push | LAST SHOT: a plain ceiling with a loft hatch, cool night; a faint creak and the hatch's edge darkens; hard cut |

## Design module contract (same as crime-axeman.mjs / crime-sodder.mjs)
tools/svg2d/lib/crime-villisca.mjs exports `VL = { shot(id, u, t, over, which) }` returning the SVG picture of a shot
at shot progress u (0-1) and absolute time t; ids as above (S01a-S28). Sheet script
storyboards/series/crime/villisca/vl-sheet.mjs renders the design sheets. Deterministic (hash seeds only).

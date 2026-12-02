# The Axeman of New Orleans, rough draft 1: shot list + design brief (1 Dec 2026)

SomeOnesCrime. New Orleans, May 1918 - October 1919. Script: lines.json (L01-L24, N narrator, A the letter's voice).
Story + music map + fact guard: project files videos/old-cartoon/crime-axeman/options-v1.md. Timeline is built at voice
speed (voices read x1.15); the finished video is posted at 1.05x. Hook L01-L05 stays in the break-in night to ~11 s posted (hook trial C1).

DESIGN TRIAL (Jonny 1 Dec): Opus designs, Fable 5.2 only reviews the design sheet before anything is built. The shared
brief /mnt/project-files/design-brief-opus-trial-2026-12-01.md (repo copy docs/rules/design-brief.md, PR #410) is the
checklist. His words: "give it all for the love of the detail", "as realistic in their style as possible", "their
shouldnt be weird looking scenes", "they should look appealing". Bar for this look: The Watcher (design-sheet-v3),
the boy in the walls (design-sheet-v3), the Sodder children (design-sheet-v2), Phantom Barber (design-sheet-v4).

## Standing notes the design must answer
- APPEALING + REALISTIC WITHIN THE STYLE: believable 1919 people (head/body ratio steady across shots, limbs of real
  length, real elbows/knees), appealing faces with clear eyes and a real expression, sets that are real places at true
  scale with contact shadows, motivated painted light (moon, kerosene lamp, gas lamp, party light), one palette per set.
  Nothing stretched, boxy, melted, floating or cut off. If a viewer could think "that looks weird", redesign.
- LOVING DETAIL on hero shots first: S01a (frame 0), S03 (the empty hook), S04 (the figure in the doorway), S06b (figure over the
  bed), S11/S12 (the letter), S17/S18 (12:14 / 12:15, the held moment), S23 (last shot). Textures: wood grain, worn paint, plaster
  cracks, cloth weave, quilt patches, mosquito netting, brass, enamel chips. Every room >= 3 story props.
- SIMPLE HANDS (Jonny 1 Dec, PR #409): one clean silhouette, clear thumb, at most 3-4 short rounded lobes, no knuckle
  lines or nails; `attachedArm` from tools/svg2d/lib/limbs.mjs with look 'simple'. Detail goes into what the hand does
  (solid contact on the chisel, the bolt, the axe haft, the cornet, the newspaper).
- CHARACTERS ACT in every shot (breathing, blinks, eye darts, head turns, hair/nightshirt/netting/curtain sway, hands
  working, weight shifts, reactions). Frame 0 moves within 0.3 s and keeps moving. Heads always on necks
  (`attachedNeck`).
- OPENING: new angle at most every 2.5 s posted (= 2.6 s timeline) until 10 s posted. No near-black: night = deep
  blue-teal with warm lamp pools, faces readable. Frame 0 subject >= 1/3 frame height.
- NO GORE, EVER: no blow is shown, no blood on people. The axe is shown on its hook, in a hand from behind, or leaning
  by a door; attacks are the shadow, the door, the waking face, the aftermath (a bandage). Children are never threatened
  on screen.
- NO LETTERING anywhere, ONE exception the story quotes: the letter (S11): readable ink handwriting "Hell, March 13,
  1919" as the dateline, the rest of the page as handwriting-like scribble lines. Newspapers, signs, the sheet music,
  shop fronts: no readable words.
- Captions are drawn by the board (upper third, y ~330); keep faces out of y 250-450 where possible.
- The Axeman is NEVER given a face: tall, broad, a long dark coat, a soft slouch hat, the face always in shadow (a dark
  oval, at most a faint glint of eyes). Scary by silhouette, size and stillness, never by looking broken.

## Look
Old hand-inked cartoon cel in solid lit 3D sets (oldcel kit + oldcel3d + the lit-room kit crime-hk-rooms.mjs), like
The Watcher, the walls, Sodder. New Orleans 1919: humid night, deep blue-teal moonlight through wooden shutters and
louvres, warm amber kerosene lamps, gas street lamps with a green-gold halo, mist. The jazz night = warm gold party
light inside, blue night outside. The letter office = a green-shaded desk lamp. Dawn = peach and lilac over tin roofs.

## Sets + props (NEW, Opus design)
1. GROCERY KITCHEN (behind a family's corner grocery, Italian-American, 1918): THE BACK DOOR from inside (four wooden
   panels, worn green paint, an iron slide bolt at mid height, a gap of moonlight under it). The lower-left panel is
   chiseled out in S01a/S02: splinters, a chisel lying on the floor beside the panel. Wood stove with a coffee pot;
   THE AXE on an iron hook by the stove with a small stack of firewood (the plant: on its hook in S01a, lifted off in
   S03, empty hook after); oilcloth table, braids of garlic and dried red peppers on a nail, shelves of jars and olive
   oil tins, a small saint's picture with a dried palm frond, a kerosene lamp turned low.
2. THE BEDROOM: iron bed with a patchwork quilt, MOSQUITO NETTING hanging from a ring over the bed (New Orleans, it
   sways in the night air), a crucifix and a rosary on the bedpost, a wardrobe, a washstand with a pitcher, tall
   window with half-open louvred shutters throwing blue moonlight stripes. Used for the sleeping couple + the doorway (S04, S05), the
   grocer waking (S06), the woman waking in October (S20).
3. THE GROCERY FRONT at night (S08, lit by a policeman's lamp the morning after): counter with a brass scale and a tin cash box with coins glinting, a hanging
   salami and cheese, barrels of beans/rice, a coffee grinder, glass jars of candy; moonlight from the shop window.
4. THE STREET (S13, S22; never in the first 10 s): a gas-lit corner of two-storey shop-houses with cast-iron balconies (galleries), wooden
   shutters, a corner grocery's awning, brick sidewalk, a puddle reflecting the gas lamp, overhead wires. Night (S02),
   morning with newsboys (S13), empty grey dawn (S22).
5. THE NEWSPAPER OFFICE at night (S10-S12): editor's desk, green-shaded lamp, typewriter, paper spike, piles of
   paper, a window to the dark street, an ashtray with a thin smoke line; the envelope and the letter.
6. THE PARLOR of the jazz family (S14 kitchen table, S16, S17, S18, S19, S23): upright piano with photos on it,
   a GRAMOPHONE with a big flower horn, a sofa with a crocheted throw, patterned wallpaper, a wall clock (pendulum)
   readable as 12:14/12:15 by its hands (no numbers needed), a doorway to a dark hall that leads to the KITCHEN BACK
   DOOR seen small at the end (the mother watches it). Same family's kitchen = set 1 dressed plainer, or set 1 reused
   for S09 (the father on the chair with the shotgun).
7. THE DANCE HALL (S15): packed, a brass band on a small stage (cornet, trombone, clarinet, drum), couples dancing,
   paper lanterns and ceiling fans, a big clock above the stage.
8. THE OCTOBER HALL (S21): a narrow hall, the bedroom door at the end ajar, a huge figure's back ducking out of the far
   door; the axe left leaning against the doorframe.
9. PEOPLE (1918-1919): THE AXEMAN (above). THE GROCER (about 45, Sicilian-born, moustache, nightshirt) + his WIFE
   (dark hair in a braid, nightgown) asleep under the netting; THE MOTHER of the jazz family (about 35, hair up, a
   house dress, later a robe; the heroine of 12:14) + THE FATHER (about 40, nightshirt + trousers + suspenders,
   plays the cornet; also the man with the shotgun in S09) + a NEIGHBOR at the piano (in a waistcoat) + TWO KIDS in
   nightclothes (girl ~8, boy ~5) on the sofa; a POLICEMAN 1919 (helmet or peaked cap, moustache, notebook); the
   EDITOR (sleeve garters, eyeshade visor, waistcoat); NEWSBOYS (flat caps, bundles of papers); dance hall crowd + band
   (simpler, mid-ground); the OCTOBER WOMAN (nightgown, long grey-streaked hair).

## Shots (line -> set -> camera -> action)
HOOK TRIAL C1 (Jonny 1 Dec, "worst minute to 10 s"): until 10 s posted (~10.5 s timeline) the picture never leaves the
break-in night in the grocer's house: kitchen -> bedroom, threat on screen, a new angle every <= 2.5 s posted, a new
hard fact every ~2 s. No street, no exterior, no wide establishing shot, no other time before 10 s. The name line L04
is said OVER the threat (the figure in the bedroom doorway), not over a new place. L01 (6 words) is finished by ~1.8 s.

| # | Lines | Set | Camera | Action / danger |
|---|---|---|---|---|
| S01a | L01 | kitchen, the back door from inside | low, slow push at the panel, first punch-in by 1.2 s | FRAME 0: the chisel blade punches through the lower-left panel at 0.3 s, a wood curl peels inward, moonlight stabs through the crack across the floor; the axe on its hook by the stove catches that light (the wrong thing); at ~1.2 s a closer angle: the panel tips inward and lands on the floor |
| S02 | L02 | close on the door | insert, push | a dark sleeve and a gloved simple hand reach through the hole, find the bolt, slide it |
| S03 | L03 | the stove + axe hook | push | the shadow falls over the hook, a dark hand lifts the axe off; the hook swings, empty (SEND MOMENT 1) |
| S04 | L04 | the bedroom doorway, from inside the bedroom | slow push past the bedpost | the Axeman fills the doorway (hat, coat, shadowed face), the axe hangs low from one hand by his leg; beyond the swaying netting the grocer couple sleeps in moonlight stripes |
| S05 | L05 | bedroom, over the bed | slow glide | the couple asleep under the netting; his long shadow slides across the quilt and up the wall; the wife turns her head in her sleep; the netting stirs |
| S06a | L06 first half | bedroom | close | the grocer's eyes open in the dark |
| S06b | L06 second half | bedroom, reverse | low angle from the pillow | the tall shadow standing over the bed beyond the netting, axe out of frame |
| S07 | L07 | bedroom, grey morning | push | the grocer sits on the bed with a bandaged head; the policeman's pencil hovers over a blank notebook page |
| S08 | L08 | grocery front, the morning after | slow glide | "He killed at least six people": first a black mourning wreath with a long black ribbon on the grocery's front door (1910s custom, no lettering), the ribbon stirring; then the glide reaches the tin cash box on the counter, coins glinting, untouched, the policeman's lamp passing over it ("never took a thing") |
| S09 | L09 | kitchen (the jazz family's) | slow push | CALM with a jolt: the father on a chair facing the back door, shotgun on his knees, eyelids sinking, lamp flickers; a creak and his head snaps up |
| S10 | L10 | newspaper office | push | the editor slits an envelope with a letter knife under the green lamp |
| S11 | L11 | close on the letter | insert, slow push | the dateline "Hell, March 13, 1919" in ink (the one readable text) |
| S12 | L12 | the editor | push | his face drains as he reads; the dark window behind him; smoke line from the ashtray bends |
| S13 | L13 | the street, morning | glide | newsboys shouting, holding papers up; people grab them, a woman covers her mouth |
| S14 | L14 | the jazz family's kitchen table | push | the mother reads the paper, slowly lifts her eyes to the back door |
| S15 | L15 | the dance hall | fast glide | packed floor, the band blasting, dancers too fast; heads keep turning to the clock above the stage |
| S16 | L16 | the parlor | glide | the father in nightshirt on the cornet, the neighbor at the piano, the kids on the sofa clapping, the gramophone horn |
| S17 | L17 | the parlor -> the hall | slow push | CALM BEFORE THE STORM: the mother in the doorway, her back to the band; the wall clock at 12:14; down the dark hall the back door in moonlight |
| S18 | L18 | the back door from the hall | very slow push | HELD MOMENT (PEAK): the door panel in moonlight; nothing moves; the bolt stays shut; a moth crosses the moonlight |
| S19 | L19 | the parlor, then dawn | glide | the father plays louder, the kids laugh; cut to peach dawn over tin roofs and balconies |
| S20 | L20 | bedroom (October) | push | the October woman's eyes open; the hall door ajar |
| S21 | L21 | the October hall | push | the back of the huge figure ducking out of the far door; the axe left leaning against the doorframe |
| S22 | L22 | the axe by the door, then the empty street at dawn | glide | the axe; then the gas-lit street corner, empty, the gas lamp going out |
| S23 | L23 | the parlor at night | slow push | LAST SHOT: the gramophone playing, the needle turning, the family asleep on the sofa, the dark hall to the back door behind them; hard cut |

## Design module contract (same as crime-sodder.mjs / crime-walls.mjs)
tools/svg2d/lib/crime-axeman.mjs exports `AX = { shot(id, u, t, over, which) }` returning the SVG picture of a shot at
shot progress u (0-1) and absolute time t; ids as above (S01a-S23). Sheet script storyboards/series/crime/axeman/ax-sheet.mjs
renders the design sheets. Deterministic (hash seeds only).

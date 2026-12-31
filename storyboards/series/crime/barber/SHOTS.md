# The Phantom Barber, rough draft 1: shot list + design brief (30 Nov 2026)

SomeOnesCrime. Pascagoula, Mississippi, June-August 1942 (a wartime shipyard boomtown). Script: lines.json (L01-L18,
N narrator only). Story + picks + fact guard: project files videos/old-cartoon/crime-phantom-barber/options-v1.md.
Timeline is built at voice speed; the finished video is sped up 1.15x afterwards (so 2.5 s posted = ~2.9 s timeline).

## Jonny's rules this video is judged on (read before drawing anything)
- LOVING DETAIL (his complaint on the last batch: "the love to the detail was lost"): every set is dense and lived-in:
  textures (wood grain, wallpaper prints, quilt patchwork, lace, chipped paint, screen mesh), small story props, light
  (moon shafts through screens, lamp pools, morning sun with dust motes), hair drawn as strands and locks, cloth folds.
  The hero shots (S01, S03, S08, S14, S16b, S17, S18c) get the most love.
- CHARACTERS MOVE, not only the camera: blinks, breathing chests, hair + curtains swaying, hands working, weight shifts,
  reactions. Frame 0 moves inside 0.3-0.8 s and keeps moving.
- OPENING: a new angle at most every 2.9 s timeline in S01-S05.
- NEVER NEAR-BLACK: night = deep blue moonlight with readable faces + warm lamp/porch pools.
- BODIES: every person is a whole connected body: head on a neck on the torso, legs to feet (or cut cleanly by frame /
  covers); every hand ONLY through tools/svg2d/lib/limbs.mjs attachedArm() from a shoulder or frame edge; hands with
  clear knuckles, finger separation, small nails, natural taper, sized to the arm; arms with real width; no floating
  hands, no detached heads (check on turns/tilts).
- NO VIOLENCE SHOWN: the threat is shown, never the hit. NO LETTERING anywhere (no signs, tags, labels, newspaper text).
- The Barber is a real man, never a monster: short, stocky, a white sweatshirt (the convent girl: "sorta short, sorta
  fat, and he was wearing a white sweatshirt"), dark work trousers, face ALWAYS in shadow (jaw and ear at most).

## Look
Old hand-inked cartoon cel in solid lit 3D sets (oldcel kit + oldcel3d + lit-room kit crime-hk-rooms.mjs), same family
as crime-walls.mjs. 1942 Gulf Coast: humid June nights, window screens everywhere (no AC), fireflies, live oaks with
Spanish moss, raised wooden cottages with porches, shipyard cranes far off. Night = deep blue moon + warm pools; morning
= soft gold. Danger colour: the slit in a screen / the shadow of the Barber = deep plum (WL.gap style). THE SHEARS are
the brightest thing in every shot they are in (a cold silver glint).

## Sets
1. CONVENT DORM (S01-S05): high ceiling, white-painted board walls, two iron-frame beds with white linen and pillows,
   a small wooden crucifix + a holy picture (plain), a washstand with a jug, a tall window with a lace curtain and a
   wire SCREEN (can be slit: o.slit 0..1, the flap opens), moonlight shafts through the mesh, a wooden chair with
   folded clothes. Morning version (S05): white sun, dust motes.
2. OUTSIDE THE CONVENT (S02): the window from the yard: clapboard wall, the slit screen, his back half through it
   (white sweatshirt, legs on a wooden crate), a moonlit sandy yard, a live oak with Spanish moss, fireflies, the
   town's roofs and the shipyard cranes far off against a deep blue sky.
3. THE TWINS' ROOM (S06-S09): small wooden cottage bedroom, faded floral wallpaper, two small beds with patchwork
   quilts, a rag doll, a toy wooden plane on the boy's bed, a dresser with a hairbrush + a framed photo (plain), an oil
   lamp or a small table lamp, the window with a screen (slit in S07), moths on the mesh, crickets outside. Morning
   version for S07-S08 (gold light through the slit). The SANDY FOOTPRINT on the white sheet (a man's shoe print in
   damp grey-yellow sand, grains spilling).
4. THE COUPLE'S BEDROOM (S10-S11): iron bedstead, a quilt, a bedside lamp (it falls in S11b), a dresser with a purse
   and coins left untouched (S11c), an open window with a slit screen, curtains moving.
5. THE STREET AT NIGHT (S12): raised wooden cottages with deep porches, rocking chairs, men in undershirts and
   suspenders with shotguns across their knees, a bloodhound on a leash nose down at a window, live oaks, a dirt road,
   wooden power poles with streetlamps (they flicker ON in S12b), a family on a porch swing exhaling. Witness cat
   cameo (tools/svg2d/channel/someonescrime/hosts.mjs) on one porch rail, one gold eye.
6. THE TAYLORS' BEDROOM (S13-S15): a double bed, a small bed for the two girls close by, a desk fan turning slowly on
   the dresser (picture only, its sound is soft wind, no hum), a vanity with perm curlers, lace curtains breathing,
   moonlight. S14: the white cloth in his hand over her face.
7. DOLAN'S HOUSE (S16): a small unpainted wooden house at night, a lit doorway, police with flashlights; behind it
   tall weeds and a sandy yard; the BUNDLE OF HAIR in the weeds (many locks tied together with string: black, brown,
   auburn, blond; strands catching the torchlight); a pair of BARBER SHEARS lying open nearby (S18c).
8. JAIL CELL (S18a): bars, a cot, a high barred window with a moon shaft.
9. EVIDENCE TABLE (S18b): a wooden courtroom table, the iron bar with a blank paper tag, a gavel nearby.

## People (cards, like crime-walls.mjs person(): pose stand/walk/sit/lie/bed/reach/hold, e{look, blink, mouth, brow})
- THE BARBER (bb): short + stocky, white 1940s sweatshirt with ribbed cuffs, dark trousers, work shoes with sand on
  them, face in shadow always (dark: 0.85 on the head), thick hands; holds the SHEARS (long polished blades, black
  finger rest) or the IRON BAR (only as a raised silhouette) or the white CLOTH.
- CONVENT GIRLS: girl A (11, long dark-brown braid, white cotton nightgown, freckles), girl B (12, brown bob, nightgown).
- NUN: 1940s black habit with white coif + wimple, rosary at the belt.
- MOTHER (twins): 1940s cotton housedress in a small print, apron, hair pinned in a victory roll, kind tired face.
- TWIN GIRL (6): honey-blond RINGLET curls (THE CURL: one bright ringlet over her left ear, the PLANT, drawn so it can
  be recognised again in the bundle), white nightgown. TWIN BOY (6): short sandy hair, striped pyjamas.
- COUPLE: husband (30s, undershirt), wife (30s, nightgown, hair in pin curls).
- TOWN MEN: undershirts, suspenders, rolled sleeves, a fedora or two, shotguns; a BLOODHOUND (long ears, loose skin).
- MRS TAYLOR: 30s, a fresh permanent wave (tight glossy curls), nightgown; S15 one chunk of curls missing above the
  ear. HUSBAND (30s); two DAUGHTERS (~8 and ~10, nightgowns).
- POLICE 1942: Mississippi lawmen: khaki shirts, peaked caps or wide-brim hats, badges as plain shapes, flashlights.
- WILLIAM DOLAN: 57, thin, round wire glasses, grey hair combed back, white shirt, dark tie loosened, suspenders,
  calm, almost polite face.

## Shots (line -> set -> camera -> action / danger). Cams always travel (glide, crane, orbit, push), eye height 0.3-1.4 m.
| # | Lines | Set | Camera | Action / danger |
|---|---|---|---|---|
| S01a | L01 "She woke up to the sound of scissors." | convent dorm, night | macro push over the pillow | FRAME 0: her long dark braid across the white pillow in a moon shaft; the open SHEARS slide in on his hand from the frame edge (>= 1/4 of the frame, the brightest thing); onset 0.3 s the blades open around the braid; her cheek + closed eye at the edge |
| S01b | L01 "Right next to her ear." | same | push on her face | her eye snaps open, the pupil slides toward the sound; above her, soft, the white sweatshirt shape bending in, face in shadow |
| S02 | L02 | outside the convent | crane up along the wall | his back half through the slit screen, sweatshirt, legs on a crate; fireflies, moss, cranes far off |
| S03 | L03 | dorm, macro | slow push | his thick fingers lift one lock, the blades close (the snip), the lock comes away in his fingers |
| S04a | L04 "She screamed." | dorm | quick push | girl A sits bolt up, mouth open, hands gripping the sheet; girl B's head lifts from the next pillow |
| S04b | L04 "He went straight out the window." | dorm | whip-pan feel (fast glide) | his white back dives through the window, the screen flap swings, the lace curtain billows after him |
| S05 | L05 | dorm, morning | glide between the beds | a nun at girl B's bed; girl B touches the blunt cut end of her bob; a few cut hairs on the pillow; girl A hugging her knees |
| S06 | L06 (CALM 1) | twins' room, lamplight | slow orbit at bed height | the mother brushes the girl's ringlets, sets THE CURL over her ear with a finger, kisses her forehead; the boy asleep with his toy plane; moths on the screen, the curtain breathing; she turns the lamp down |
| S07 | L07 | twins' room, morning | push to the window | the neat slit in the screen, its edges curled inward, gold light pouring through, a moth on the mesh |
| S08 | L08 (SEND MOMENT) | twins' room, morning | slow top-down drift | the girl sits up and touches the short cut place over her ear (THE CURL gone); on the white sheet beside her a sandy shoe print, grains spilling; held breath |
| S09 | L09 | twins' room, night (memory, deep blue) | low angle up from her pillow | his faint silhouette standing over her bed, still, shears catching moonlight; the boy in the next bed breathing, asleep |
| S10 | L10 (REHOOK) | couple's bedroom, night | slow push from the door | the couple asleep; at the foot of the bed a stocky shape stands, only a shape |
| S11a | L11 "A couple woke up to an iron bar." | same | push on the husband | his eyes snap open; the bar raised in silhouette against the window |
| S11b | L11 "He beat them both in their bed." | same | close, low | cut BEFORE any hit: the bedside lamp topples and smashes, light swings across the wall, the wife's hand grabbing the quilt |
| S11c | L11 "He took nothing." | same | glide | the empty window, curtain moving; the purse + coins untouched on the dresser |
| S12a | L12 "Now every man in town slept with a gun." | street, night | long glide along the porches | men on porches with shotguns, one rocking, one lighting a match; a bloodhound pulls along a window; the cat on a rail |
| S12b | L12 "Even the Army let the town turn its lights back on." | street | crane up | streetlamps flicker on down the road one by one, warm pools on the dirt; a family on a porch swing exhales |
| S13 | L13 (CALM 3) | Taylors' bedroom, night | slow orbit | Mrs Taylor asleep beside her husband, the two girls in the small bed close by, the desk fan turning, curtains breathing, crickets |
| S14a | L14 "She woke to a sickening smell." | same, close | push on her face | her nose wrinkles, her lids flutter |
| S14b | L14 "Something passing over her face." | same, close | slow push | his hand with the white cloth comes over her face from the frame edge; her fingers claw the sheet; her eyes open wide above the cloth |
| S15 | L15 | same, lamp on | glide | she sits up touching the missing chunk in her perm; husband jolting awake; the girls in nightgowns by the bed; the window open, the screen slit |
| S16a | L16 "Weeks later ... William Dolan." | Dolan's house, night | glide in behind the police | flashlights on the porch; Dolan opens the door, glasses glinting, calm |
| S16b | L16 "Behind his house, they found a bundle of human hair." | Dolan's back yard | push down along a torch beam | the beam sweeps the weeds and stops on THE BUNDLE: many locks tied with string, strands lit |
| S17 | L17 (PAYOFF) | macro on the bundle | slow push | among the dark locks one honey-blond ringlet: THE CURL from S06 |
| S18a | L18 "He swore he never touched anyone's hair." | jail cell | slow push | Dolan on the cot, hands open, calm face, moon shaft through the bars |
| S18b | L18 "He got ten years. For the iron bar." | evidence table | glide | the iron bar with a blank tag, a gavel; a hand sets the bar down |
| S18c | L18 "Never for the scissors." (LAST SHOT) | Dolan's back yard, macro | slow push | the barber shears lying open in the sandy weeds, the torch beam slides off them and they glint once in the dark; hard cut |

## Music + sound map (orchestra only in scary scenes, NO drones, NO hum; calm = 1940s Gulf Coast warmth)
S01 two dry snips, then low string tremolo + slow timpani pulse (S02) / S03 the snip is the sting, strings drop /
S04 brass stab on the scream, pizzicato running / S05 single cello / S06 warm muted blues guitar + crickets (CALM) /
S07 guitar cut, silence + crickets / S08 one low harp note, held breath / S09 low strings creep / S10 dead stop /
S11 timpani + low brass hits, a lamp smash, then silence / S12 snare roll + low horns, a dog's bark; S12b horns
resolve warm / S13 almost nothing, crickets, the soft fan wind (CALM) / S14 high violin cluster rising / S15 cut /
S16 slow timpani walk / S16b stop, one cello / S17 harp + cello / S18 low minor chord, hard cut after "scissors".

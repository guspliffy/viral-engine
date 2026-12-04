# Tokoloshe: Fable check of the combined design sheets (4 Dec 2026)

**Verdict: build-ready after fixes.** Items 1-4 block the board (hero, frame 0, care rule); 5-9 are one pass each; 10-12 are polish.

Judged at half size only: the nine sheets in `out/legend-tokoloshe/sheets/` against the five locked looks in `ref/`.
Px are at 1080x1920, u are sheet units. Colours from the preview are by eye, not measured.

## Fixes, most important first

1. **[creature] [combined] combined-heroes, shot 17 HERO + creature-turn "front" + creature-poses "17 HERO hiss".** The hero is a
   dead-front, upright figure on stilt legs (box 31 u wide x 51 u tall) with the snout hanging like a mask: it reads as a standing
   person in a horse skull, which the care rule forbids. Re-pose as look-3: body turned 25-30 deg off front, elbows out, chest
   6-8 u off the floor, head the lowest and nearest point, hiss mouth open to camera, tail trailing right. Box at least 1.6 wide
   to 1 tall; on screen 900-980 px wide, 780-860 px spines to claws, head stays about 300 px, open mouth at least 200 px tall.
   Never show the dead-front standing view in the film.
2. **[sets] [combined] every moon cell (heroes 1, 3; states 2, 6, 20, 22, 31; sets-b HERO MOON, GOGO).** The moon shaft is a
   hard-edged pale quad at roughly 35-40 % and reads as a pane of glass; in shot 17 it lies over the creature and hides it.
   Finding: shaft at 12 % or less with soft edges, light pool on floor and wall only, always behind the creature and people.
3. **[combined] combined-heroes, shot 1 FRAME 0.** Three reads are missing against look-2. (a) Her face: head is cut by the right
   edge and turned away; put the whole head in frame, centre near x 900, y 680, about 250 px wide, on her side facing camera,
   eyes shut. (b) The foot: it sticks out flat at the foot post (x about 200); hang the shin vertically over the SIDE rail at
   x 480-540, sole at y 1250-1290, toes visible. (c) The hand: it sits about 230 px right of and 180 px below the foot; bring
   the claw tips to 30-60 px under the toes on the same x. Blanket hem must not cover any finger.
4. **[creature] creature-turn "reaching" + frame 0 arm0.** The hook of the film is a plain grey hand. Give it look-2's tells: web
   filled between all fingers to 60 % of finger length (lamp key `#b5572a` in frame 0, night key `#4d5f60` elsewhere), hooked
   claws `#0d0f12` 2 u long, 3 drips `#a9bfcc`. Hand at least 215 px (already measured), web readable at 360 px wide.
5. **[creature] creature-turn "side" and "q3", poses 18, 21, 27.** Long thin legs with the belly high (about 40 % of the height is
   air) read as a dog or hyena with a crocodile head. Lower the standing body: belly 8-10 u off the floor, elbows and knees out,
   and spread webbed feet as wide as the hand (12 u) flat on the ground in every standing pose.
6. **[people] people-poses "asleep_foot k0/k1", "fan (5)", "snatch (18)".** All three are planks; legs pass below the mattress
   line. asleep_foot: on her side, spine curved 20-25 deg, upper leg hip 55 deg and knee 80 deg, cheek on the forearm. snatch
   reads as a limp body hanging head-down: head up 20 deg, eyes open on the stone, reaching arm straight with spread fingers,
   other hand gripping the bed edge.
7. **[people] people-gogo "PAIR catch", "PAIR hold", "PAIR shake", "PAIR hug k1" (and states 20, 22, 31).** The girl's legs hang
   through the bed and in catch she floats flat at chest height. In all pairs: her knees or seat ON the mattress line, feet
   tucked, nothing below the mattress top; catch torso 30-40 deg from vertical. Gogo "asleep (5, 12)": the arm stands straight
   up; rest the hand on her chest.
8. **[people] [combined] states shot 6 MOON and shot 22 DARK.** The girl's legs (6) and both figures' arms (22) lose their skin
   fill and show as 2 px pale outlines, like wire. Keep the fill; rim only 1 u on the light side as DESIGN-PEOPLE says. Limbs are
   also stick-thin next to look-2: shin 6-7 u, forearm 5 u.
9. **[creature] creature-poses "19 climbing her low corner" and "3 / 20 jump, slap a hand short".** Both are a nose-down tangle
   under the bed block; the action cannot be read. Body axis 35-45 deg up toward the bed edge, head and one spread hand at the
   edge, hind feet on the floor.
10. **[creature] creature-turn "side", "q3" (flank patch).** The pink patch with two dark holes reads as a small skull face on
    the haunch, a second face on the creature. Drop the holes: bare patch 9 x 5 u with 3 rib lines, no symmetric marks.
11. **[sets] [combined] combined-heroes shot 34b-35 NEST, sets-c NEST cells.** The runoff from the stone is a solid blue stripe
    about 20 px wide, so stone plus stripe read as a ladle. Finding: 4 px trickle at 40 % or separate drops. Reeds are sparse and
    dull next to look-5 (dense woven ring, yellow-green, wet); stone in the wide is about 10 % of frame width, look-5 has 45 %;
    feet and broom are far too small in the back.
12. **[creature] [combined] heroes shot 25-27 GOGO DARK; creature-turn head close-ups.** The creature on the bed is about 270 px
    long and melts into the wall; the gape cannot be seen. Body at least 520 px, jaw gap at least 180 px in the gape shot. Head
    lit side looks about 2 steps under the brief's `#66777a`; bring it to key and keep the `#9fc4e0` wet rim on the top edge.

Builders' open points, ruled: front-view face read = item 1 (confirmed, top). Poses sheet = only 19 and 3 / 20 are broken, the
rest hold. Hero at 55 % = overruled by item 1, see the question below. Frame-0 foot and fingers = item 3 (confirmed). Lying
poses = item 6, gogo's legs = item 7 (both confirmed). Limb tops as round masses = only visible in the dead-front view, gone
with item 1. Dark head close-ups = minor, inside item 12.

## What already works and must not be lost

- Creature in side and q3: long toothed snout, wet spine strip, snapped reed, hanging weed, thick tail. A river animal, never a
  person. Keep the too-wide gape (25), the eyes in the gap (2 / 7) and the hook silhouette at the window (29).
- Gogo standing and sweeping (stand, sweep k0 / k1, shot 33 MORNING): headwrap, crimson dress, stoop, a warm face with no
  caricature. The girl's face, cream dress and pocket patch match look-2.
- The sets' palette and props: purple wall with the zigzag band, teal shutters and cabinet, crimson blanket, bed on red bricks,
  orange lamp disc. Shot 2 NIGHT (eyes plus hand on the brick) and shot 20 LAMP (pair above, creature at the brick) compose well.

## Open question, with my default

- Hero size: 55 % of frame height cannot hold in a low sprawl (look-3 is about 43 % high and 93 % wide). Default: measure the
  hero by width, 900-980 px.

One line on the brief: our snout is about twice as long as the locked r2 looks. I would keep it, because it is what stops the
head reading as a face, but it is a departure from "Use these" and is the producer's call.

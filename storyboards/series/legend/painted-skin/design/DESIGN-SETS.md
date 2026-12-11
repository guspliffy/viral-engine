# Painted Skin: sets, props, light (Opus, 11 Dec 2026, STORY v2)

Recipe A, svg2d, Lechuza look; people + the demon + the skins: Fable. Units and cameras as Kuchisake
(`legend-kuchi-world.mjs`: plan cm, `camera()`, `viewAt`, `moonAt`, `lampLevel`; hh 25.5). No grass row, frame sharp,
nothing brighter than the subject, no lettering, no Chinese characters on anything (no signs, no scrolls with
writing: scrolls show painted mountains only), never crime code. Old China, no period kitsch: no dragons, no
pagoda-roof clichés on every building, no red-and-gold everywhere; warm wood, paper, plaster, grey tile.

## 1. Reuse first (base v2 set bank when it lands, else these files on main)
| from | what | use |
|---|---|---|
| `legend-kuchi-home.mjs` | `home`, `paperShadow`, `gapSliver` | S3 bedroom: the sliding paper door lit by the moon outside, shadows on the paper (13-17, 20, 29) |
| `legend-kuchi-world.mjs` | `camera`, `viewAt`, `light`, `lampLevel`, `moonAt` | every set; lamp on/off/relight (12, 19, 21, 39) |
| `legend-kuchi-look.mjs` | `mood`, `grade` | MOODS + grade, re-keyed below |
| `legend-korea.mjs` | `house` (paper doors, lamp, latch, moon), `jar` | S1 study window wall + lattice; jars in the yard |
| `legend-hachi.mjs` | `shojiShadow`, `window` | the torn-hole window (S1) as a variant of `window` with a ragged hole mask |
New per video: the lattice pattern (Chinese: ice-crack and square-in-square, not the Japanese grid), the moon gate,
the lantern lane + stall + temple door (S2), the curtained bed + dressing table + bronze mirror (S3), the props.

## 2. Sets
**S1 the study (shots 1-7).** Outside: courtyard of packed earth, grey tile roof edges, a round moon gate in a
white plaster wall (shot 6), two glazed jars, a bare plum tree. The study wall: dark wood posts, a lattice window
(ice-crack pattern) with paper, ONE ragged torn hole the size of a face (centre of frame in shot 1; hole edge = torn
paper fibres, 6-9 px). Inside: low table (dark red-brown lacquer), candle on a dish, two ink dishes (red, black), a
brush rest, the flat skin laid out, rolled landscape scrolls in a jar, a bookshelf with string-bound books, a woven
mat. Props >= 3: candle, ink dishes, scrolls jar.
**S2 the market lane (8-10, 22-24, 33-38).** A narrow lane of shuttered shops, red paper lanterns on strings (warm
pools on the ground), the Taoist's stall (folding table, a cloth with a plain yin-yang-free cloud pattern, bells,
a few paper charms with NO writing: red paper with drawn circles), a rubbish heap with baskets and broken jars
(shot 34), a small temple door with a dark inside (38). Night version; grey-before-dawn version (lanterns out,
sky pale slate, mist band).
**S3 the bedroom (11-21, 25-33, 39-44).** The Kuchisake home door logic: sliding paper door, the moon outside
lights it (doorGlow), shadows of anything outside land on it; a hook for the whisk outside the door frame (its
shadow on the paper). A canopy bed with dark curtains tied back, quilt; a tall paper screen beside the bed (the
heart silhouette, shot 20; the smoke silhouette, 29); a dressing table with a round bronze mirror on a stand, a
comb, a powder box (42-44); oil lamp on a stand. Courtyard visible through the open door in 11 (study window dark).

## 3. Props (code, Opus spec; the skins are Fable's)
- jade brush: pale green handle, gold band, red tip, 220 px when hero (frame 0, 18, 28, 31, 43); falls with a clack.
- horse-tail whisk: short red wooden handle, long pale hair (12-20 strands that swing); torn version = handle + a
  few strands; floating strands (17, 22-23).
- wooden sword (peach wood, warm tan, carved guard), gourd (two bulbs, cork, cord; jumps + cork in 30)
  the madman's stick; silk cloth (40); oil lamp + candle with flame flicker (no glow gradient).
- heart: only ever a silhouette (20) or a warm red glow from below frame (40); never drawn as an organ.
- smoke: flat green-grey hand-cut layered shapes, rolling (29-30), never blur.

## 4. Light + colour (one MOODS table, `mood(threat)` first in every frame)
relief: lamp gold #ffc46b on warm wood #7a4a32, paper #f3e3c0 · calm night: indigo #22264a, moon #e8efff, doorGlow
#bcd8ff · threat: violet-black #171530, the demon's green #4f7f52 kept, rim 3-4 px pale green on dark · dawn (41):
grey-rose #c9a8a6 through the paper. Candle in S1 and the lamp in S3 are the only warm sources; the moon outside is
the cool one. Shot 19 lamp out -> blue room; 21 relit; 42 black -> candle; 44 candle out -> black for the last
SWISH (the only allowed near-black frame, 0.8 s). Night mean luminance 22 %+ (25-40 % in the first 8 s).

## 5. Builders (Sonnet, one narrow job each; A first, then B, C, D in one message)
A world: plan + cameras for S1-S3 on `legend-kuchi-world.mjs`, MOODS. B S1 study + courtyard + torn window. C S2
lane (night + dawn) + stall + rubbish heap + temple door. D S3 bedroom on the Kuchisake home + bed + screen +
dressing table + props of section 3. Each proves its set on one contact sheet with the views of its shots.

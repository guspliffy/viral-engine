# El Coco (Spain) - design brief for the Fable designer

Story + picks: OPTIONS-v1.md in this folder (O1 + F1 + E1 starred, story v1 lines 1-20). Route: svg2d legend look, like
tools/svg2d/lib/legend-sandman.mjs + scenes/sandman-sheet.mjs (the quality bar: Sandman + Tiger were the Instagram hits).

## Jonny's rules this design must meet (30 Nov, all caught on drafts before, so they are checked before he sees anything)
- LOVING DETAIL: impressive, lovingly detailed images. Texture (roof tiles with chips + moss, whitewash cracks, wood grain on
  shutters, embroidered quilt, candle wax drips, lace), painted light, small story props in every room. Hero shots first.
- CHARACTERS ACT: every design takes acting params (breathing, blink, head turn, hand moves, fingers curl, cloth/hood sway,
  hair strands sway), not only the camera. Frame 0 moves within 0.3-0.8 s (his head turns toward camera, fingers tap tiles).
- HANDS: clear knuckles + finger separation, natural taper, small nails, ALWAYS attached to an arm (use limbs.mjs
  attachedArm where it fits). No mitten kid hands, no striped bony gloves.
- HEADS ATTACHED: head-neck-body join holds on every turn/tilt/lean (check burst frames).
- READABLE, NEVER NEAR-BLACK: data 30 Nov: threat big on screen in frame 0 and to 8 s, frames never near-black in the first
  8 s. Night = moonlit blue + warm window/candle light, the Coco's silhouette always reads against a lighter sky or wall.
- No lettering anywhere. Deterministic: hash() seeds, no Math.random, no clock.

## Designs
1. EL COCO: tall (~2.4 m when he stands), shapeless hooded cloak of layered rags that moves like smoke at the hem, face only
   half shown in the hood (pale long jaw, two glinting eyes, never a clear full face until the held moment), very long thin
   elegant fingers (5, jointed, nails), ear that can press to things. Poses: crouch on the roof (ear to chimney, one hand on the
   tiles, tapping), hang upside down from the eave looking in a window, stand in a dark corner, lean over a bed (face inches
   from the pillow, sniffing, hood falling forward), walk away. Params: talk, sniff, eye glint, hood sway, finger tap/curl.
   The held moment close-up: his face over her closed eyes (biggest detail budget after frame 0).
2. LUCIA (8): dark curly hair with strands, nightdress with embroidery, real hands. Poses: in bed awake, reading under the
   blanket with a torch (torchlight glow through the quilt), freeze listening, eyes squeezed shut + trembling lids, breathing slow,
   sitting up at dawn, pale stare. Close-up: her face on the pillow, eyes shut, lids trembling.
3. ABUELA: black dress, shawl, grey bun, rosary, warm wrinkled face, real old hands. Poses: sitting on the bed edge singing
   (talk/sing mouth), stroking Lucia's hair, blowing out the candle, opening curtains at dawn.
4. THE CAT: small grey-striped cat walking on the windowsill, sits, then bolts.
5. SETS: (a) moonlit Andalusian rooftops, curved terracotta tiles, chimney, warm window glow below, stars, a church tower far;
   (b) Lucia's bedroom: whitewashed walls, wooden shutters (can creak open by themselves), iron bed with embroidered quilt,
   candle on a chair, shelf with books, a doll and THE COCONUT (brown, hairy, three dark holes like a face; param turn 0..1 so it
   faces the bed at the end), crucifix, lace curtain; states: candle lit, dark moonlit, dawn; (c) the window from outside with him
   upside down.
6. CLOSE 2D: shadow fingers sliding over the shutter, dust falling from the ceiling on a tap, torch under the quilt from Lucia's POV
   (page of a book, no readable text), the coconut close at dawn.

## Output
- tools/svg2d/lib/legend-coco.mjs (header doc like legend-sandman.mjs: API, frame order) + tools/svg2d/scenes/coco-sheet.mjs
- Sheet render -> /mnt/project-files/videos/folklore-legend/el-coco/design/design-sheet-v1.jpg + frame0-v1.jpg (full-size still
  of frame 0) + heldmoment-v1.jpg. Also a 12 fps strip of frame 0 over 0-2.5 s (motion check) frame0-strip-v1.jpg.

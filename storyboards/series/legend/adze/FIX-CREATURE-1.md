# FIX-CREATURE-1 (director, 4 Dec ~00:20 Berlin): the coded true shape is far from Sol's (Jonny OK'd Sol's creature)

Compare: ref/adze-look-1-creature.jpg (left) vs out/legend-adze/sheets/creature-model.png (T4, commit f54b720).
The firefly form fly() is GOOD: don't touch it. All fixes are in adze() true shape, faces, hands, burn, swarm brightness.
Source of truth: SOL-BUILD-PROMPTS.md section 1 key points (Sol's sheet is 941x1672; scale x1.1477 to 1080x1920).

1. FIX silhouette. WRONG: a round ball body under the wings. DO: Sol's "Smoke body" path exactly: head low-left,
   spine (210,227)->(325,155), hump arch through (464,126) and (690,310), kink (707,523), taper into THREE twisting smoke
   tails ending x350-690 at y912 (Sol px); slim waist, no belly, no legs (the lower body becomes smoke). Crouched it spans
   ~920 px. DONE WHEN: an overlay PNG (coded silhouette outline in yellow over the scaled ref) shows the key points within
   ~40 px: out/legend-adze/sheets/creature-overlay.png.
2. FIX arms + hands. WRONG: thick dark tubes ending in dark mitten blobs. DO: two long thin forelegs from Sol's shoulders
   (226,329)/(363,234) via elbows (301,588)/(523,500) to wrists (169,801)/(356,788); forearm seams #B7CB4B 2 px branching;
   each palm 70x83 with 3 blunt lobes running into 6-9 S-shaped roots 75-130 px that spread on the floor; a 2-3 px
   broken rim #6A55A3 on the outer edge so the hand reads against the dark floor.
3. FIX head + mouth. DO: small shield head (Sol path (94,256)...(110,294)), two tapered antennae with ochre joints;
   faces: watch = a thin vertical seam; smile = a shallow curve with a short row of teeth; open = a LONG narrow split
   from the mask tip down toward the chest, BOTH edges lined with paired off-white needle teeth (16+), interior dark,
   never a solid dark V wedge.
4. FIX chest. WRONG: an egg with bars plus a grey halo circle. DO: a hollow opening INSIDE the body silhouette (Sol path
   (235,314)->(310,310)->(416,454)->(373,501)->(263,423)), seven arcing rib bars clipped to it, core #DCE94B / #93AF37 with
   a #F8E77A flame tongue; light = one soft green ellipse screen .20 (no grey halo).
5. FIX wings. DO: two ragged wing-cases from the hump that fray at the bottom into torn wedges and smoke (Sol arc
   (312,194)->(446,91)->(595,111)->(736,321) ending in wedges near (713,520),(638,480)), dense pattern: 3 rows of 18 ochre
   dots 4-9 px + 12 broken scallops + ochre edge band like Sol.
6. FIX smoke. WRONG: hard hooks. DO: soft S-curved smoke tails in 2-3 layered tones with rim ribbons, slowly drifting (t).
7. FIX ceilingY: bend the spine/neck lower under the beam; never squash the whole body.
8. FIX burn. At burn .5-1 the body must visibly break apart (pieces drifting off, outline breaking, sparks spiralling up);
   it must stay readable under the FIRE grade (draw the burn pieces bright, or lift).
9. FIX swarm near flies: as bright as fly() on the sheet (green-gold core + glow).
DON'T TOUCH: fly(), the export names/params (add params only), LK colours (no new hex).
Re-render creature-model/poses/unfold/phone sheets + the overlay; look ONCE; report OPEN items.

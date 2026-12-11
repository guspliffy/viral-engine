You are reviewing the faces of a coded 2D cartoon "stock cast" (folklore shorts, clean storybook line, flat cel colour). Look at all 8 images
tile-1a.jpg ... tile-4b.jpg in this folder. Each tile: rows = one person at one head yaw (label at the left: child, woman, man, elder, sister-nightshirt,
girl cream (HoG), man linen (HoG), each at yaw 0 = front and yaw 35 = three-quarter), columns = face states (tiles "a": calm, talk .6, half lid, lookUp;
tiles "b": fear, look -1 (eyes to screen left), look +1 (to screen right), scream).
Task (xhigh, be strict, a viewer on a phone must never read a face as weird):
1. List EVERY cell whose expression looks weird, off-model, asymmetric by mistake, squeezed, cross-eyed, dead, or not matching its state name.
   Example the producer found: "man 35, fear": the eyes look squeezed together. Per finding: tile, row label, column, what exactly is wrong (which eye,
   lid, iris, brow, mouth, how far off), severity (blocking / visible / minor).
2. Group the findings by cause (e.g. far eye at 3/4 placed too close to the near eye; fear eyes too round; brows too low in half lid).
3. Per cause, how you would fix it in a parametric face: say in plain numbers relative to the head (eye spacing as a fraction of head width,
   far-eye width at 3/4, iris size relative to the eye, lid height, brow offset, mouth size/position). The face code draws each eye as an almond
   (width W, height H) at x = +-0.18 head-height from the face centre, squeezed toward the turned side at 3/4 by (1 - 0.55*|sin yaw|).
4. End with the 6 cells that most need fixing first.
Write the full report to sol-face-review.md in this folder (do not use -o for it), and finish with a 3-line summary.

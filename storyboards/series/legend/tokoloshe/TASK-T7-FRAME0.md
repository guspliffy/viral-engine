# TASK T7: frame-0 bed long enough for the girl (builder, Sonnet; part 5)
Owns ONLY: tools/svg2d/lib/legend-tokoloshe-sets.mjs VIEWS.FRAME0 (+ its header comment line 17 / 369), the hFrame0 frame in
storyboards/series/legend/tokoloshe/combined-sheets.mjs, and the girl's asleep_foot pose in tools/svg2d/lib/legend-tokoloshe-people.mjs.
Problem (T6): FRAME0 bed legs [0, 91.6] u at k 9.3, so the 138 u girl was drawn at u 5.4: she reads as a doll on a too-short bed.
Target = ref/tokoloshe-look-2-frame0-r2.jpg (look at it ONLY via `node tools/preview.mjs <img> --scale 0.3`): the bed runs across
the whole frame and off the RIGHT edge; the girl lies on her side along it at the SAME scale as the bed, knees bent (curled), head
on the pillow at the right, her bare foot hanging over the rail at the foot post (x ~125-180, sole ~ y 1290), arm0 below it.
1. Bed: legs [0, 170] (the head end is off-frame right), mattress top and rails unchanged on screen; pillow at the right edge.
2. Girl at u 9.3 (GU default 9.3): add opts.curl 0..1 to asleep_foot (curl 1 = upper leg hip ~55 deg, knee ~80 deg, the hanging
   foot leg unchanged) so her length on screen fits ~950 px; frame-0 uses curl 1. Head may crop a little at the right edge if needed.
3. Re-run node storyboards/series/legend/tokoloshe/combined-sheets.mjs; preview the hFrame0 cell at half size; foot touches the
   rail line, body ON the mattress (no float, no sink), arm0's fingers 60-120 px below her toes.
Never read a lib whole (grep -n + sed -n). Commit "Tokoloshe T7: frame-0 bed + girl scale", push with
git -c push.negotiate=true push origin legend-tokoloshe (pull --rebase first: an Opus builder pushes the creature lib in parallel).
Report under 10 lines.

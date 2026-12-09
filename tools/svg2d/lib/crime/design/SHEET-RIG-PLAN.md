# Sheet rig: characters measured from Jonny's model sheets (plan, 9 Dec 2026)

Jonny, 9 Dec 12:47 Berlin: "i provide reference sheets for you to follow them exactly and match the looks ... look
closely, plan and match them instead of redoing them. do it properly once." The first Talker (kit tube-per-bone body,
shapes designed by eye) looked like a wooden mannequin. So the shapes now come from the sheets by measurement, and the
kit skeleton only moves them. One method for every character on any sheet, crime and folklore.

Rules it must keep (Jonny 3 Dec, traced art): nothing may look imported or stay still; one consistent line style; no
auto-trace wobble. So we never place the bitmap or a raw trace: we measure contours, fit smooth curves with few
points, bind them to bones, and draw them with our own fills and one stroke style.

## Steps

1. **Measure** (`tools/svg2d/sheetmeasure.py`, run once per sheet): for each view (front, three-quarter, profile,
   back) of a figure: crop, separate the paper, split the figure into materials by colour clusters (skin, jacket,
   shirt, tie, trousers, shoes, hair, line), and per part take its outer contour. Fit smooth cubic curves (corner
   points kept where the sheet has a corner, e.g. lapel notch, shoe toe); resample each part to a fixed point count
   that starts at a fixed landmark, so the same part has the same points in every view. Inside each part take the
   shade tone (second colour cluster) as its own contour. Units: head heights, origin the floor point under the
   pelvis. Output `lib/<series>/cast/sheets/<name>.json`: views -> parts -> { pts, fill, shade: { pts, col }, z }.
2. **Fit the skeleton**: from the measured silhouettes (crown, chin, shoulder line, elbow crease, wrist/cuff, crotch,
   knee, ankle), set the prop set numbers so the kit joints sit where the sheet's joints are. The body's proportions
   are then the sheet's, not a guess.
3. **Bind** (`lib/kit/sheetrig.mjs`): every contour point gets bone weights at the neutral pose of its view (nearest
   bones, blended near joints). Per frame the kit solves the pose; each point moves with its bones' 2D transforms.
   Between views, points blend by yaw (equal point counts make this a straight interpolation); parts hidden in a view
   (far arm in profile) fade by z order, never pop.
4. **Draw**: fills sampled from the sheet, shade shapes moved with the same bones, ONE stroke for every outline
   (warm brown, the sheet's width at our size, round joins, no wobble), inner lines (lapels, creases, cuffs) from the
   sheet's line cluster as open curves bound the same way. Hands: the sheet's hand shapes in the kit's grip poses.
5. **Check**: neutral views drawn by the rig next to the sheet, overlaid at 50 %: the outline must sit within 1.5 % of
   the figure height everywhere. Then reach, walk, sit and kneel through limbgate, legcheck, armcheck, handcheck.

## Order (each step shown before the next)

1. Front view of the bald lean base: measure, fit, bind, draw neutral + one reach + two walk frames. Show Jonny the
   overlay with the sheet.
2. The other three views and the blend by yaw.
3. The Talker on top (head and hair from the Talker sheet's head views, tie), then compact base and the Teller.
4. The six base actions from the pose sheets, with the sheets' hand close-ups as the grip shapes.

Body variety (Jonny 9 Dec): bodyOf changes the skeleton; the bound contours stretch with their bones, and widths scale
with the body's width fields, so one measured base serves many body types.

## Decision after step 2c (9 Dec): discrete views, not blended outlines

The four measured views match the sheet (overlay max 1.3-3.4 %), but blending outlines between views broke the figure
at 112-135 and 202-248 degrees, and walk poses in profile lost the far leg and hands (far limbs were "hidden" in that
view's measurement). Hand-drawn animation does not blend a turnaround either: it uses the model sheet's views and
swaps between them. So:
1. **Views are discrete.** The figure's yaw relative to the camera picks the nearest view node: front 0, three-quarter
   +-40, profile +-90, back 180 (a negative yaw = the mirrored drawing, left/right parts swapped). No blending of
   outlines. A turn on screen swaps views on twos (one view per 2 frames along the turn), the way an animator times
   a turn; the head may lead by 2 frames.
2. **Every limb is drawn in every view.** Sleeves and trouser legs are sweeps from the measured near-limb width profile
   of that view (the far limb uses the near one's profile mirrored, drawn behind by 3D depth with the part's shade
   colour as its fill), so a walking far leg or a reaching far arm always exists and stays attached.
3. **Torso, jacket, head and shirt stay bound outlines per view** (small deformations only); hands and shoes are the
   view's rigid shapes on the wrist and foot bones, near and far.
4. Any pose is first judged in the view the pose sheets use for it.

## Open item for the compact rig (director, 9 Dec)

compact.json's fitted prop puts the hip at 2.78 hh and the knee at 1.56 (lean: 3.23 / 1.77), but on the sheet both
bases have the same leg length and the same height: the compact's wide pleated trousers hide the crotch gap, so the
measured "crotch" sits too low. Before rigging compact, refit its hip and knee from the lean's leg ratio scaled by the
compact's height (hip ~3.19, knee ~1.74), keep its own widths, and re-run its overlay.

## Body variety (decision 9 Dec, after two sweep rounds)

Making the old kit moves clean for any bodyOf body failed: after two rounds the proven range shrank to heads 7-7.5
and near-base widths (pops and wrist bends in the kit's sit/kneel/recoil/fall moves). Crime actors now pose through
the sheet rig's named poses and prop-driven grips, not the kit move library, so variety comes from:
1. per-actor scaling of a measured base in the sheet rig (height, head size, shoulder/waist/hip width, limb length and
   thickness, belly), each range proven on the base actions (walk, sit, kneel reach, stair, carry, umbrella, handoff)
   with the limb checks;
2. a new base sheet (made in Codex in the same style, Jonny's standing OK) for a truly different build (heavy-set,
   elderly/stooped, short, tall), measured like lean and compact.
bodyOf stays in the kit for kit-drawn figures with its narrow proven range.

## Identity bodies (decision 9 Dec, after actors-vs-sheets-v2)

Talker and Teller on the lean/compact base bodies plus an identity layer do not match their own sheets: the base
suits differ (Talker's sheet jacket is buttoned single-breasted with pocket flaps and a small shirt V; Teller wears a
red-brown vest with a belt band, cream blouse sleeves, high-waisted pleated grey-brown trousers and flats).
So each identity's full body is measured from its OWN sheet views (front, 3/4, profile, back) with sheetmeasure.py,
exactly like lean and compact, into sheets/talker-body.json and teller-body.json, and the traced head goes on top.
lean and compact stay the generic base bodies for new characters (scaled, recoloured, new heads).

## Method change for crime people (decision 9 Dec ~16:00 UTC, after sheetrig-poses-v2)

The sheet rig's posed bodies (sheetrig-poses-v2.jpg) stay generic next to the panels: stiff arms, the panels' 3/4
views drawn in profile, baggy bunching trousers on the compact, the umbrella pose wrong. The folklore traced-actor
method (lib/folklore/cast/actor.mjs makeActor: every view and every action key traced from a sheet drawing, rig bones
move the traced parts, look layer for recolour / size / head swap) gives sheet-exact results that Jonny approved for
Resi, Mama and Papa (papa-proof-traced-v3-show.png). Jonny's first ask was ONE reusable template for both series.
So crime people use the folklore method too (one shared actor system, folklore owns actor.mjs/rig.mjs/traced.mjs/
trace_vt.py, crime only adds its traces + rigs under lib/crime/cast/traced/):
- Talker, Teller: 4 views + their sheet's walk/sit/gesture keys + the traced heads (heads.mjs, done).
- Lean, compact: the bases sheet's 4 views.
- Base actions (stair rail, kneel reach, umbrella walk, desk rest, two-hand carry, envelope handoff) and 4-key walk
  cycles: Codex panels in the sheet style (/mnt/project-files/base-crime/codex/PROMPTS.md), traced as action keys.
- New body builds: a new Codex base sheet, traced the same way; look.body w 0.85-1.15 h 0.9-1.1 within a build.
The sheet rig (lib/kit/sheetrig.mjs, sheets/*.json) stays in the kit as a measured-outline tool; crime actors no longer
depend on it.

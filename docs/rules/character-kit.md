# Shared character kit and movement base (trial design, 3 Dec 2026)

Status: BUILT, PR #465 (kit 1) and kit 2; build spec `tools/svg2d/lib/kit/SPEC.md`, moves list `tools/svg2d/lib/kit/MOVES.md`. Asked by Jonny in the cost thread, 3 Dec 2026:
"most of the characters are the same base anyways right just a bit different design so their movement could be from the
same base", "also since we have created so many videos already cant we use the data from these for the future
movements? so we dont need to figure out everything new again", and "sounds good" to computed contacts.

## 1. Where we are

Only arms (`attachedArm`, `mittHand`) and necks (`attachedNeck`) are shared, in `tools/svg2d/lib/limbs.mjs`. Every
video writes its own people: 20 clip libs of 86-466 KB (Villisca 466, Axeman 353, Bus 350, Hachishakusama 307,
Barber 306, Setagaya 301), with at least 15 separate figure rigs (`person()`, `figure()`, `rig()`, `figureCore()`) and
about 12 copies of the same two-bone IK (`ik`, `ik2`, `ik3` in Setagaya, Villisca, Golem, Hesse, Hidebehind, Mary,
Pandora, Paw, Perchta, Perchta hag, Strigoi, Yuki, Aufhocker). Walls' `person()` is Barber's with 32 lines changed.
Each new rig breaks in new ways, and Sol finds them one by one: design guide Part B counts hands and arms 37 %, hand
on prop 23 %, cuts 21 %, feet and walks 15 %, pose in-betweens 10 % of 829 items. Each rig is also paid for twice:
the Fable design and the builders who learn it.

## 2. What the kit is

One shared lib (a new `kit.mjs` next to `limbs.mjs`) with three layers:

1. **Skeleton (engine, built once).** Pelvis, two spine segments, neck, head, two shoulders, two-bone arms and legs
   with FIXED bone lengths in head heights, feet with heel, ball and toe. Proportions are parameters: child, adult,
   elder, tall creature (Hachishakusama), hunched hag (Perchta), so one skeleton covers every biped we have drawn.
   Views: front, 3/4, side, back (the turnaround views Axeman and Villisca already use). One IK, the fixed-length one
   from Villisca (`ik2`: "a reaching arm is as long as the hanging one").
2. **Skin (Fable's design, per character).** The design split stays: Fable draws the head per view and expression,
   hair, the garments as shapes hung on bones (torso, sleeves, trousers, skirt, robe, cloak), shoes, palette. A
   character is a spec plus those drawing callbacks, so a new character is a design file, not a new rig. Looks: a
   small adapter per look (legend ink, old cel), so the skeleton never changes with the look.
3. **Contacts and logs (built in).** Hands come from `limbs.mjs` and reach with `gripTarget`; held props use
   `heldProp`, resting props `restOn`; feet come from the gait (section 3) or `plantFeet` (lib/contacts.mjs, PR #454).
   Every part logs itself with its owner name (`logArm`, `logHand`, `logHead`, `logFoot`, `logProp`), so armcheck,
   headcheck, handcheck, contactcheck and cutcheck judge every kit character with no extra code.

Non-bipeds (the Mano Peluda hand, the Tiktik bird form, animals) stay custom drawings, but they log like the kit.

## 3. The movement base: moves harvested from past videos

A move is a function of time and a few parameters on the skeleton, the same for every character. We do not invent
them: each comes from the video where it already passed Sol after its fixes, with that video's Sol items as the list
of what broke and how it was fixed. Harvest = rebuild it on the kit skeleton, keep its tuned numbers.

| Move | Harvest from (clip lib) | Why that one |
|---|---|---|
| walk, quiet walk, run, back-up, shuffle | `gaitAt` + gait table, legend-mary.mjs | contacts at fixed times, pelvis eases into rest over the ankles (Sol r2 fix), 5 tuned gaits |
| hag / limping gait, one odd foot | `gaitState`, `footFrame`, legend-perchta-hag.mjs | goose foot + shoe, alternating plants (Perchta FIX 6 and 28 were the fixes) |
| stand, idle breath, blink | `person()` idle, crime-walls.mjs / crime-barber.mjs | shoes on the floor line first, then legs, hips, torso (the order that keeps feet down) |
| sit, sit-to-stand | `person({ sit })`, crime-walls.mjs; bed poses `figureCore`, legend-perchta.mjs | seat height drives the hips; head-centre alignment in bed poses |
| lie in bed, peek over the quilt | `pillowSepp`, legend-perchta.mjs; quilt grips, legend-coco.mjs | Perchta FIX 13 and El Coco FIX 19 / 26 fixed |
| kneel, lean over | `kneelOver`, legend-yuki.mjs | Yuki-onna is the best-retaining video (25.2 % finish) |
| crawl | `crawlPose`, legend-yuki.mjs | |
| reach, grab, hand-over | `ik2` fixed lengths, crime-villisca.mjs + `gripTarget` / `heldProp` | arms never stretch; the hand lands on the grip point |
| climb stairs or a wall | `climbLegs` + `leg3`, crime-setagaya.mjs; `climbOut3`, crime-bus.mjs | Setagaya Sol r1 #2 knee fix and #16 plant-each-step fix |
| turn (view change) | turnaround views, crime-axeman.mjs / crime-villisca.mjs | four views already drawn per character |
| stumble, fall, recoil | none proven yet | a new move: motion sheet first (section 4) |

Before each harvest the builder reads that video's Sol r1 / r2 items for the move (in its storyboard folder and in
`/mnt/project-files/videos/`), so the kit version starts with the fixes, not the bugs.

## 4. Motion sheets: test each move once

For each character, every move the film needs is rendered as a short motion sheet: a 12 fps strip of 1-2 s, plus the
contact overlay (planted feet, grip points, the floor line). Sol checks the sheet once, at design time, with the watch
list. A move that passes is marked PROVEN for that look and proportion set in a moves list in the kit folder (date,
Sol round). The shot spec only uses PROVEN moves (the rule in PR #451); a brand-new move gets its sheet first. A shot
then only picks a move, its timing and its path, so the in-betweens are no longer invented per shot.

## 5. Trial: one video

1. Build the skeleton, the two looks, logs and contacts, and the first five moves: stand, walk (Mary gaits), sit-to-
   stand, reach / hand-over, lie in bed. One engine thread, separate from the video threads.
2. Fable designs the trial video's cast as kit skins (heads, hair, garments), then one Fable check, as the design
   split says. Motion sheets for each character x move, one Sol round.
3. Build the trial video (the next new folklore or crime video after the four now running; those finish as started)
   with kit characters only.
4. Measure against the last four videos: people code per video (target under 40 KB, was 125-270 KB of new rig
   code), Sol round-1 items in hands, hand on prop, feet and in-betweens (target half), builder and design dollars
   for people, and Jonny's look verdict. Adopt only if it wins (Jonny, 8 Nov: workflow changes prove themselves in a
   trial first).

## 6. Risks

- Everyone looks the same: the skin carries the silhouette (garment shapes, proportions, head), and Fable keeps the
  design. The skeleton is invisible.
- A creature that is not a biped: stays custom, with logs.
- The first video costs more (the kit is built once); the saving starts with the second.
- Old-cel and legend looks differ in line work: the look adapter, not two kits.

## 7. The kit learns from every bug (Jonny, 3 Dec 2026, IN FORCE)

Jonny: "this should be updated when we or sol find bugs in the movement and design so we steadily improve so we dont
need that much of bug fixing for future videos". So a bug is fixed once, in the kit, and every later video has the fix.

- **Where the fix goes.** A bug in how a kit figure moves or is built (bones, joints, IK, feet, hands, necks, draw
  order, a garment hanging on its bones, a move's timing or in-betweens) is fixed in `tools/svg2d/lib/kit/`, never
  patched in the video's board or clip lib. A bug in one character's design (head, hair, a garment shape) is fixed in
  that skin; when its cause would hit any character, it also becomes a rule line in `tools/svg2d/lib/kit/SKIN-RULES.md`,
  which Fable gets with every kit design brief.
- **Who and when.** The director, in the same step the item is fixed: a Sol item, a check WARN, Fable's check or
  Jonny's note. The builder's fix list names the kit file; the fix ships in that video's PR.
- **A guard so it cannot come back.** Each kit fix adds a numbers case to `tools/svg2d/kit-selftest.mjs` or a shot to
  the motion sheet (`tools/svg2d/scenes/kit-moves.mjs`), and one row to the fix log in `MOVES.md` (date, video, item,
  what was wrong, what changed, the guard).
- **Proven moves stay proven.** A fix that changes how a PROVEN move moves puts its sheet shot into the running
  video's next Sol check (no extra round); its row in MOVES.md names that check.
- **One owner.** Kit files are edited by one thread at a time; a second video that needs a kit fix asks that thread or
  merges main in after it, as with the props3d registry.
- **Measured.** The improvement loop's ledger row counts kit fixes and Sol round-1 items on kit figures; they should
  fall from video to video.

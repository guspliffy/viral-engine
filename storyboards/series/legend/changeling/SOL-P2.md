# Sol part 2 (gpt-6.2-sol xhigh on Jonny's PC, 4 Dec ~03:35 Berlin; pack tmp-sol-changeling-parts d9f2dce; VERDICT: FIX 19)
Draft 1 = out/legend-changeling/d1/cg-d1.mp4. Times 1x. Strips out/sol-pack/p2/. Sol's words, then the director's DO.
Owner: cg-p2.mjs + tools/svg2d/lib/legend-changeling-people.mjs (+ dog/baby in it). Never move shot starts outside 36.74-76.32,
never move voice starts (cg-mix.mjs AT), never change DUR. Care: the hot iron never touches anything living.

1. VISIBLE 36.74-40.79 shot 14: blue sleeve ends in a sharp point across her back, arm looks detached at the shoulder. DO: the
   back-view arm joins the shoulder with a round sleeve cap; no pointed sleeve; armcheck clean.
2. MINOR 40.79-43.53 shot 15: dog frozen. DO: breathing (ribcage 2 % at 0.5 Hz, fast = fear), a tremble, ears twitch once,
   lip curl on the growl. Also hand-off OPEN: hackles saw-like -> softer tufted ruff (a few uneven tufts, not a zigzag).
3. VISIBLE 43.53-46.50 shot 16: her covered lower half hangs past the bed frame; the pillow lifts with her back. DO: legs + blanket
   inside the bed frame (blanket ends at the footboard); pillow stays put when she sits up.
4. BLOCKING 46.50-48.00 shot 17: she slides to the door crack in a fixed crouch, shoes overlap the footboard, never steps. DO:
   start clear of the bed (feet on the floor line), 2-3 real creeping steps (plantFeet, stopAt at the door), body bobs per step.
5. VISIBLE 47.25-47.33 shot 17: elbow jumps up, forearm flips across her mouth. DO: one hand rises to her mouth eased over 0.4 s
   (fear gesture), other hand on the door frame; no ELBOW_UP, no flip.
6. VISIBLE 48.00-52.70 shot 18 (jig): legs snap between raised-foot poses, hips stay centred, no weight transfer. DO: hip shifts
   over the standing foot each step (6-10 px), body bobs down on each landing, legs ease between poses (no snap); arms swing with
   the jig (hand-off OPEN: jig arms stiff vs Sol ref 3: elbows bent, arms out, piping hands at the mouth).
7. VISIBLE 52.87-54.35 shot 19a: face stays front-on as it swaps to a frown; it freezes mid-kick until the cut. DO: on the stop,
   the head SNAPS (fast but 3-frame eased) to the door (3/4 turn toward the door), the kicking foot comes down first, then hold.
8. MINOR 55.88-59.55 shot 20: cradle looks empty after 19b showed it asleep in it. DO: the changeling's bonnet visible in the
   cradle in shot 20 (asleep, small, a little breathing).
9. VISIBLE 59.55-63.80 shots 20/21a/21b: wise woman's fingertip never taps the egg. DO: in 21a/21b the finger lifts and taps the
   egg twice (contact frames on the shell, the egg rocks 2 deg on each tap).
10. VISIBLE 63.80-65.94 21b->22a: shells already lined up and steaming; no cracking or placing shown. DO: 22a starts with an
   EMPTY griddle/hearth spot; she cracks one egg (hand-off says crack_egg exists: fix GRIP_GAP 63.84-64.09, egg 45 px off her
   hand) and sets the half-shells down one by one (the row grows); steam starts only after they are on the fire.
11. VISIBLE 65.90-65.94 22a->22b: she jumps from standing to kneeling with scissors already in hand at nearly the same angle. DO:
   make 22b a clearly different framing (closer, lower: her hands + coals), so it reads as a cut; first frame of 22b shows her hand
   taking the scissors off the thread hook (or the scissors are in hand in 22a's last 0.5 s already).
12. BLOCKING 66.94-67.52 22b->22c: open scissors swing across her cheek and eye; the cut leaves them still in her grip. DO: the
   scissors path stays low (below her chin, away from the face), she lays them OPEN in the coals before 22c (release frame shown);
   22c / 23 show them lying in the coals. Hand-off OPEN: 22b mother's limb stretched -> arm lengths within armcheck limits.
13. MINOR 67.52-68.25 22c: cradle hood stays wide open, no opening beat. DO: the hood creaks open a little across 22c (0 -> 8 deg,
   eased, starts 0.2 s in).
14. MINOR 67.52-70.91 22b/22c/23: steam vanishes at the cut and stays absent. DO: steam over the shells in every shot that shows
   them, continuous across the cuts.
15. VISIBLE 68.19-68.25 22c->23: sleeping face pops to a wrinkled glare while the shoulders drop behind the rim. DO: 23 starts with
   the same face and shoulder height as 22c's end; the eyes open and the glare grows over 0.5 s AFTER the cut, then the rise.
16. VISIBLE 68.83-70.17 shot 23: head, torso and hands slide straight up together. DO: a real sit-up: hands push on the rim first,
   torso pivots up from the hips (arc, not a lift), head lags then leads; 1.3 s eased.
17. VISIBLE 70.91-76.32 24a/24b: cradle lining shows through a gap between chin and collar: the head floats. DO: close the neck gap
   (neck/collar under the chin, head overlaps the collar by >= 6 px) in both shots.
18. VISIBLE 71.16-76.32 24a/24b: shoulders + hands locked; mouth cycles the same shapes: mechanical cackle. DO: shoulders shake
   with each laugh burst (uneven), hands clutch/curl, head tips back on the peak, mouth shapes follow the voice (L20 words json),
   non-repeating.
19. MINOR 76.22-76.32 24b->25: wide-open laugh cuts to a closed-mouth frown. DO: 24b's last 0.3 s the laugh closes to a grin;
   shot 25 (part 3) opens on the same grin (tell the director what 25's first frame must be: part 3 owner fixes 25).

## Precheck items for part 2 (out/legend-changeling/d1/PRECHECK.md)
P1. GRIP_GAP egg 22a: covered by 10. PROP_POP scissors 66.71 22b: covered by 12. HEAD_TILT 43.55-45.22 shot 16 bed_sit_up:
   neck follows the head (<= 40 deg apart). Check every part-2 line in PRECHECK.md (armcheck/handcheck/headcheck WARNs in
   shots 14-24) and fix or mark "intended: <why>".

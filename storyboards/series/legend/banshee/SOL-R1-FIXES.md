# Banshee: Sol round 1 fixes (director, 3 Dec 2026)

Source: `SOL-R1.md` (Sol r1 on the 59 strips, VERDICT FIX 30, 4 BLOCKING). Times = 1x board seconds. The 30 findings are
grouped into 10 items (numbers in brackets = Sol item numbers). Every item says the HOW; the builder types it in and makes no
creative choice of its own. If a number here fights SHOT-SPEC, this file wins for these shots only.

Order: 1-3 first (BLOCKING), then 4-10.

1. BLOCKING. The tongs and the comb never jump (Sol 8, 11, 13, 15).
   - Shot 16 (37.37 s): the tongs leave the hearth only through a contact. Granny's right hand reaches `slots.tongs` at u 0,
     the hand meets the handle by u 0.20 (hold 3 frames, closed grip), then the tongs move WITH the hand. No frame where the
     tongs are in her fist without that contact.
   - Shot 19 (43.70-45.90): reframe K19 (pull f down or move x/yaw) so BOTH tong jaws and the comb are fully inside the frame
     with >= 60 px margin; comb >= 120 px wide; the jaws close on it on screen (squeeze 0 -> 1 over u 0.90-1.30).
   - Shots 20b -> 21a (48.38-48.75): the comb stays clamped in the tong tips across the cut, same state both sides (jaws
     closed, comb at the tips). Nothing behind the cuff; the comb is never hidden while the fingers are open.
   - Shot 24b (53.42-54.67): the crushed tongs and Nora's raised hand must be in frame together at the same depth: move the
     tongs (or K24b's look) so the crushed jaws sit right beside/below her palm, both fully visible, so "that would have been
     her hand" reads as a side-by-side width comparison. Hand stops ~20 cm above the grooves, not in front of her face.

2. BLOCKING. Shots 35b-36: the handhold carries the line "Nora held her hand all night." (Sol 25, 26, 27).
   - 35b: reframe K35b so the joined hands are fully in frame (>= 60 px from the right edge), Granny's grip readable.
   - 36: Nora kneels ON the floor: shins and feet on the flagstones, floor line visible in frame (lower the camera or pull
     back); her head at Granny's knee only in phase (b). Hands stay joined across the cut 35b -> 36 and through (a) and (b):
     Granny combs with her RIGHT hand only, her LEFT holds Nora's hands on her knee the whole shot. No both-hands-at-hair pose.

3. BLOCKING-adjacent: the window arm comes THROUGH the gap (Sol 1, 2, 10).
   - Shots 18, 20b (41.70-43.70, 47.30-48.38): the arm is drawn behind the casement edge and the stone jamb (clip it to the
     gap aperture: outside part drawn first, then jamb + casement over it); the sleeve shows in the gap; the wrist lies on the
     sill TOP surface (y of the sill top, not its front face). Nothing pale crosses the solid jamb.
   - Shot 3b (7.60-7.93): her elbow stays on the same side of the silhouette all shot (no flip); the reaching hand ends on the
     glass pane, never over the wall.
   - Shot 4 (8.45-8.53): fingertips follow the wrist (same drag direction, no upward jump); the streaks are drawn from the
     fingertip's PAST positions, so they trail behind the nails only.

4. Feet carry every move (Sol 4, 12, 14, 18, 24, 30). One rule: a foot on the ground stays locked to the ground until it
   lifts; the body moves over it. Use `feet` / the lib's planted-foot helper (look it up: `node tools/svg2d/apiindex.mjs
   --find foot`), not a sliding body.
   - 9a (18.78-19.28): Nora walks across the stones in 3 steps (0.5 s each): push-off, swing, land; feet apart on each plant.
   - 20a (45.90-47.23): weight shifts onto the front foot before the torso moves; back foot lifts after; no scissor.
   - 21b (49.55-50.05): heels up, toes SKID on the floor (spec), never both feet in the air; Granny's near hand is in front of
     Nora's belly (arm around her waist), not at her rear hip.
   - 27 (60.95-61.12): sitting -> standing through 3 in-between keys over 0.45 s (lean forward, hands push, knees extend);
     feet stay where they were.
   - 35a (81.69-82.35): 2 planted steps, then the drop to kneeling via one knee first over 0.4 s; no skid.
   - 40 (97.07-99.62): the shoes travel forward: the pavement (reflections, kerb, puddles) scrolls past at stride speed,
     ~0.7 m per step, the planted shoe stays fixed against the pavement.

5. Shot 5 (10.68-10.77): the fist opens over 0.30 s through 2 in-between hand keys (edge-on -> three-quarter -> palm up); the
   white strands are part of the comb from frame 1 of the shot, no pop (Sol 3).

6. Heads and hair never pop (Sol 5, 6, 21, 22).
   - 11a (23.72-23.85): head turn eased over >= 8 frames, shoulders follow 30 % of the turn.
   - 13a (28.48-29.23): one view for the whole glide (profile, hair down her back); no swap to the blank hair curtain.
   - 31b (72.72-72.89): the hair lock moves behind the shoulder over 10 frames (ease), brooch revealed gradually.
   - 33 (75.89-76.14): the plait keeps its narrow braid shape all shot; sway <= 10 deg, no sheet.

7. Draw order and contacts (Sol 7, 9, 19, 23, 29).
   - 14a and 34a (31.80-33.35, 78.72-79.33): the hand and comb are drawn AFTER the chair (in front of the rail).
   - 16 (37.87-39.53): Granny's far sleeve starts at her far shoulder and is drawn behind the torso; it never reaches the jaw.
   - 29 (67.02-69.02): the palms sit apart (>= 40 px gap); each thumb on its own palm's inner edge, no crossing.
   - 34a (77.92-79.87): the comb starts AT the hair (above the ear) and strokes down the lock; it never crosses eye or
     cheek; the free hand's fingers close AROUND the lock (contact), holding it while the comb runs.
   - 38a (90.42-91.42): Nora's forearm in front of the chair leg with a natural bend (no square elbow), or moved clear of the
     leg by >= 20 px.

8. Shot 25b (56.85-58.57): the hug reads as two people. Offset the bodies: Granny three-quarter behind Nora (Granny x -60 px,
   head higher); her far arm over Nora's back with the hand on her shoulder blade, her near arm round Nora's waist; then the
   ear tuck (spec u 1.00-1.60) with the right hand (Sol 16).

9. Shot 30 (69.02-71.32): the face is pressed, not pasted. Use the frame-0 figure (f0Her + KEYF): hair and shoulders behind
   the glass, the lower edge soft (fades into hair and mist over >= 80 px, no hard line); on the press, glass fog grows round
   the mouth and the cheek flattens (Sol 20).

10. Window and latch read (Sol 17, 28).
   - 26 (58.57-60.87): the casement is visibly OPEN (0.3) at the cut and holds 0.25 s; Nora's hand pushes it shut over
     u 0.25-0.60 (2-frame bounce); the latch drops at u 0.65-0.75; latch >= 50 px long, rim-lit.
   - 37 (90.02-90.42): the latch fills >= 70 px, rim-lit against the glass, nothing in front of it; it lifts over 0.4 s.

## After the fixes
ONE self-check pass, ONE fix pass, rest reported OPEN (no loops): `armcheck`, `headcheck`, then `precheck` on the whole film;
12 fps strips of every shot you touched (same names as the Sol pack, `bs-strip.mjs`) + the cuts 20b/21a and 35b/36;
render draft 2 with the mix at 1x (`bs-render.mjs ... --mux`), cache keeps untouched shots. Report PASS / OPEN per item.

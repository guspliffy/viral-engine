# The wife who never eats: what every brief shares (director, 22 Dec 2026)
Paths from the repo root /home/user/viral-engine. CLIP = storyboards/series/legend/two-mouths. LIB = tools/svg2d/lib. CAST = LIB/folklore/cast. Branch two-mouths-video, one shared checkout.
- **Truth:** CLIP/STORY.md (LOCKED), CLIP/SHOT-SPEC.md (what each picture must do), CLIP/design/DESIGN.md (numbers; section 7 corrects the art), CLIP/design/ref/*.jpg (key-I1, key-I2, key-I4, key-I6, wife-sheet: Jonny OKed the look). All colours: LIB/legend-tm-look.mjs (TM: moods, M, E); read its header.
- **THE BAR IS THE KEYS**: same line, same shapes, same richness. People are drawn NEW as **soft puppets**: every part its own hand-cut curve typed from the key (measure it: crop + grid), in units of hh (head height), layered back to front; natural sloping shoulders, tapered arms with a real elbow, cloth that hangs and folds, textile that follows the cloth.
  A puppet is a drawing that MOVES: joints overlap under the ink (no gaps, no hinge circles), parts bend (curves through 3-4 points), nothing scales or squashes visibly, no shape pops between two frames.
- **Pattern to copy** (Jonny: "i like the style of this vide a lot"): CAST/kun-heads.mjs, CAST/kun-bodies.mjs, CAST/kun-hair.mjs, LIB/legend-kun-room.mjs. Read ONLY their usage headers and by grep the helpers you want (arm, limb, cloth, locks, lattice); import or copy freely. NOT its hands.
- **SIMPLE HANDS (Jonny, twice, also in close-ups):** one clean mitten silhouette + a clear thumb, at most a soft dent where fingers would part; no separate fingers, joints, nails. The keys show too many fingers: do not copy that.
- **Arms** (his note this morning: "the arms look weird"): each arm grows out of ITS OWN shoulder, elbow bends the way a real one does, forearm and upper arm about equal, never crossing the chest from the wrong side, never mirrored by accident. Look at every reaching arm large.
- **Pose, not 3D:** a body has well-drawn poses at a fixed angle, each with small ranges (lean, breath, shoulder, head, arm targets). A new angle = a cut and another drawing.
- **Life:** breath, blinks, hair and cloth driven by time; every state a pure function of (t, state numbers); no Math.random, no clock.
- Line and textile rule: the look file's header. Painterly marks inside shapes (2-3 tones, a hand-cut shadow side, few seeded marks). No perfect circles, no vector flatness, no lettering. No blood, no wound, no fangs.
- Size: a whole frame stays under 700 KB svg. Clip / pattern ids through TM.uid(). resetIds once per svg only.
- Gates read logs: limbs and heads you draw are logged with logArm / logHand / logLeg / logHead of LIB/limbs.mjs (grep how CAST/kun-bodies.mjs does it), owner "wife" | "man" | "granny".
- Machine: 4 cores shared by five agents. Stills small (scale 1/3, or one 1080 frame), nothing over 60 s in the foreground. Simplest loop: your own proof file writes a .svg, one Playwright screenshot.
- **Spend:** write whole files in big first drafts, look at ONE sheet per subject, fix in one pass. At most ~10 image looks. Do not re-read long files. About $7 of tokens is the target.
- Commit after the first write and after each item: `git add <own paths>; git commit -m "wip <task>" -- <own paths>`; on .git/index.lock wait 2 s, retry. Never push, never `git add -A`, never touch HANDOFF.md, NOTES.md, a README (send its line).
- Sheets for the director: JPG, long edge <= 1200, in /mnt/project-files/videos/folklore-legend/two-mouths/sheets/ (network mount).
- Report: STATUS / FILES / CHECKS / NOTES / LEARNED, at most 150 words. What is still below the key is named, not hidden.

## The one contract (all of W1, H1, scenes)
Screen px everywhere; k = px per hh; yaw + faces screen right (0 front, 35 = 3/4, 90 profile, 180 from behind; negative = left); pitch + looks down; roll + tips clockwise.
A figure function: `wife(pose, st)` / `man(pose, st)` / `granny(pose, st)`, st = { x, y (where the pose touches floor / beam / tub bottom; for busts the base of the neck), k, t, flip, head: { yaw, pitch, roll, expr, look: [lx, ly], talk 0..1, blink 0..1 }, arm targets handL / handR: [x, y] | null, lean, ... } -> { back, front, hands, at: { neck, head: { x, y }, crown, nose, mouth, handL, handR, foot, waist ... } }.
Draw order: back (hair / far arm behind everything of that person), front (body + head), hands (over props they hold). Default expr transitions `mix: { from, to, u }`.
hh: wife 1.0, husband 1.1 (long gaunt head), neighbour 0.95. Standing: wife 7, husband 6.8, neighbour 5.8 heads.

## Screen TARGETS of the views (1080x1920)
| view | target |
|---|---|
| BEAM (1, 7, 23A, 24, 38) | key-I1 at scale 1.89 of a 600-wide key, moved down: big round beam across the frame y 455-645 (rope lashings left x ~70, right x ~990); his head centre (606, 485) k 285, chin y 627, body lying to the left, box right (800, 400); fish string (960, 120-370) above right; her crown mouth centre (560, 985) about 340 px wide; her face profile left at (398, 1175) k 250, lap bottom y 1770; barrel (937, 1480); pot + hook (105, 1640); hearth edge from y 1800; shoji + blue night left x 0-300, y 640-1330; tub behind right x 780-1080, y 830-1250. LAST FRAME: same room, same beam; HER head centre (606, 485) k 265, body to the right; HE kneels, head (351, 1230) k 270, hearth + pot in front right |
| NOSE (2A, 5, 6, 23C) | on the beam, close: his face (600, 930) k 560, beam top edge y ~1130 in front of his chin, box left (230, 960), biggest fish + 3 others hanging right x 860-1000, y 560-1150, dark thatch behind |
| TOP (2B, 3) | steeply down on her head: the mouth centre (540, 1050) 640 px wide, her face foreshortened in front of it below (540, 1500) k ~330, shoulders + lap, mat, floor and fire glow round her |
| POST (4) | a square smoke-black post x 440-640 from floor to beam; her back + the open mouth below (300, 1500) k 170; beam at y 560-690 with his face over it (700, 540) k 150 |
| HATCH (8) | inside the thatch: beam from lower left to right, the smoke hole (blue moon light) at (800, 900) 420 px wide; box (260, 1150); he between, face to us (560, 950) k 300 |
| HEARTH (10B-11A, 13, 14, 18) | key-I2: he left, head (245, 885) k 245; she right, head (650, 865) k 235, both kneeling, sunken hearth with pot below y 1500; board + knife right front, EMPTY and long; tub behind her right; shoji left with night |
| NECK (12, 15) | the back of her head (540, 1010) k 470, lips on the crown; he beyond the fire (820, 1080) k 130 |
| FACE (16, 17) | her front bust, head (540, 1000) k 560; wall soft behind |
| EMPTY (22) | from the back corner over the dark floor to the open shoji right (blue light carpet), wall with the pale round shape of the missing tub in the middle |
| COIN (36, 37) | he 3/4 at the hearth, head (560, 830) k 330, hands with coins (560, 1300), fire from below, black beams above |
| DOORS (9, 10A, 19, 34, 35) | two house fronts wall to wall seen flat from the lane: his bare sliding door x 60-430, her door x 640-1010 with the thick iris bunch over it (825, 640); straw eaves y 300-560; standing people k 170 (head y ~900); closer = push |
| INSIDE (20, 21) | her tiny step room: paper lamp, door behind them with the iris seen through the open top; both k 300 |
| ROW (33) | five fronts in a row, the camera travels 2400 px |
| ROAD (25A, 28) | key-I4: moon (190, 210) 260 px wide; she (430, 850 head) k 225 walking left, tub (840, 860) 520 px wide; path rising to the LEFT; marsh + village far below left |
| RIM (25B, 26, 27) | in the tub: rim across the lower third, his head and shoulders (640, 980) k 330, the mouth left (330, 900) 420 px wide; night cedars gliding past |
| CLEARING (29, 30) | the mouth + tub rim close (29); she turned back to us k 300 (30A); slope with him running to us k 230 (30B) |
| IN (31) | low between tall iris leaves, his face flat on the ground (500, 1450) k 330, hair coming from the top |
| EDGE (32) | she at the marsh edge, full figure k 190, head (560, 800), leaves and his head from behind in front |

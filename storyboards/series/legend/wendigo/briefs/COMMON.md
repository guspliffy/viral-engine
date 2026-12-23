# The Wendigo: what every brief shares (director, 22 Dec 2026)
Paths from the repo root /home/user/viral-engine. CLIP = storyboards/series/legend/wendigo. LIB = tools/svg2d/lib. CAST = LIB/folklore/cast. Branch wendigo-video, one shared checkout.
- **Truth:** CLIP/STORY.md (LOCKED), CLIP/SHOT-SPEC.md, CLIP/design/DESIGN.md (section 8 corrects the art), CLIP/design/ref/*.jpg (Jonny OKed the look). Colours: LIB/legend-wen-look.mjs (WL: read its header first; import, never copy a hex; a missing colour = add ONE row to TABLE and say so).
- **THE BAR IS THE KEYS:** thick swelling violet ink, 2-3 flat cel tones with hand-cut shadow shapes, long flowing wood grain, plaid and knit that follow the cloth. Jonny on our last film in this way (Kuntilanak, CAST/kun-*.mjs): "i like the style of this vide a lot". Same technique here: every person is a **soft puppet**: each part its own hand-cut curve typed from the key (measure it: crop + grid), in units of hh (head height), layered back to front; sloping shoulders, tapered arms with a real elbow, cloth that hangs. NOT the stock cast (director's departure from DESIGN section 2: its tube arms don't reach the keys).
  A puppet is a drawing that MOVES: joints overlap under the ink (no gaps, no hinge circles), parts bend, nothing scales or pops between two frames.
- **SIMPLE HANDS, everywhere, also giant and in close-ups (Jonny, three times):** one soft shape, a clear thumb, 3 short lobes at most hinted by 2 short notches, no nails, knuckles, joints, creases. His only complaint about the last film was its detailed hands.
- **Respect:** the Windigo is a living Ojibwe and Cree tradition and nobody from there has read this. An ordinary trapper family around 1930. Plain wool, plaid, knitting, wood grain only. NOTHING that imitates Native patterns or objects (no fringes, zigzags, diamonds, beads, feathers, woven symbols, drums, carved figures), no antlers, claws, fangs, fur, blood, bones, nothing that hints what the meat is.
- **Dad is kind in every frame:** one face, one smile, never a snarl. What is terrible is his size and his care.
- **Pose, not 3D:** a body has a few well-drawn poses at a fixed angle with small ranges (lean, breath, shoulder, head, arms). A new angle = a cut and another drawing. Heads have a yaw range.
- **Movement:** eyes, then head (3-4 f), shoulders, arm, hand; hair and cloth last (5-8 f) with one small overshoot; ease in and out; breath 3-4 s; uneven seeded blinks. Every state is a pure function of (t, numbers); no random, no clock.
- Size: a whole frame under 700 KB svg. Clip / pattern ids through WL.uid(). Textiles = one <pattern> per cloth per frame.
- Limbs and heads you draw are logged with logArm / logHand / logLeg / logHead of LIB/limbs.mjs (grep how CAST/kun-bodies.mjs does it), owner "josie" | "brother" | "dad".
- Reads: usage HEADERS of files and grep, not whole libraries (CAST/kun-heads.mjs / kun-bodies.mjs / kun-hands.mjs may be read by the owner of the same subject only). Copy code you need into YOUR file; never change a kun file.
- Machine: 4 cores shared by five agents. Stills small (scale 1/3, or one 1080 frame), no video renders, nothing over 60 s in the foreground. Loop: your proof file writes an svg and one Playwright screenshot (`require('playwright')` works anywhere). Write each preview to a NEW filename (the Read tool caches by path). Images you Read: long edge <= 1200 px. Look at few, big enough pictures: every one costs.
- Commit after the first write and after each item: `git add <own paths>; git commit -m "wip <task>" -- <own paths>`; on .git/index.lock wait 2 s, retry. Never push, never `git add -A`, never touch HANDOFF.md, NOTES.md, a README (send its line).
- Sheets for the director: JPG, long edge <= 1200, in /mnt/project-files/videos/folklore-legend/wendigo/sheets/ (network mount: re-read ~10 s after writing).
- Budget: about $5 each (the whole film has $80-110). One build, one look at your own sheets against the keys, one fix round, done.
- Report: STATUS / FILES / CHECKS / NOTES / LEARNED, at most 150 words. What is still below the key is named, not hidden.

## Sizes (cm): hh = that person's own head height, crown to chin; k = px per hh of THAT person
| who | hh | height |
|---|---|---|
| Josie, 10 | 24 | 132 (5.5 hh); morning 142 |
| brother, 8 | 23 | 118 (5.1 hh) |
| Dad g 0 | 27 | 174 (6.4 hh) |
| Dad g 1 | 40 | 1.5 x: 258 standing, so he kneels, back on the beams (h 196) |
| Dad g 2 | 54 | 2 x: 345, on his elbows, the back on the beams |
| Dad g 3 | 320 | kneeling about 15 m; hand 240 cm; an eye 80 cm wide |

## The one contract between heads (A), bodies (B, C) and scenes
Screen px everywhere. yaw + = faces screen right (0 front, 35 three-quarter, 85 profile, 180 back; minus = mirrored); pitch + = looks down; roll + = tips clockwise. Lamp side: `light: 1 | -1`.
`head = dadHead(o) | josieHead(o) | broHead(o)`, o = { x, y (head centre), k, yaw, pitch, roll, expr (name | { from, to, u }), look: [lx, ly] (-1..1 screen), talk 0..1, blink 0..1, t, seed, light, rim, past } -> { back, front, at }; at = { crown, chin, mouth, eyeL, eyeR (screen left / right), neckTop, throat, ear } in px [x, y].
`body = dadBody(pose, st) | josieBody(pose, st) | broBody(pose, st)`, st = { x, y (the pose's own point: floor under it, or base of the neck for busts), k, flip, lean, breath, t, seed, light, rim, near, far (arms: { pose, grip: [x, y], ang, hide, top }) } -> { back, front, hands, at: { headAt: { x, y, k, yaw, roll, pitch } (spread into the head), neck, chest, lap, handL, handR } }.
Draw order: head.back, body.back, body.front, head.front, body.hands.

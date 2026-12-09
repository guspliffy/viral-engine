# Building paper: crime channel (v1, 4 Dec 2026)

The one paper a crime video is built from, with the run card of its thread (`docs/rules/cards/README.md`). It
replaces every older rule line for crime (the old texts are in `docs/archive/`, never read for a video).

**How it changes:** only at the review after every 3 crime videos (`docs/rules/workflow.md` "The review"), with
Jonny's OK and a new version number (v2, v3). Nothing is added between reviews; a video finishes on the version it
started with. A finding that would also help folklore (limbs, props, cuts, light, cost) goes on the shared list
`/mnt/project-files/rules-draft/SHARED-FINDINGS.md` for the folklore review; a look never crosses channels.

## 1. What we make

- One weird true crime case as a creepy story, 90-120 s posted at 1.08x, one subtitled version; only if every beat
  is interesting, never padding. A retention drop is a story problem: never propose "shorter" as the fix.
- Cases mostly from the Weird Crimes podcast list (de.wikipedia.org/wiki/Weird_Crimes, not yet done), plus weird
  crimes we find ourselves; 3-4 options, one starred (as at every choice step: hook, anchor, ending, cover).
- Never a case involving child abuse, not even as an option (a child's death in a murder case is allowed, no gore).
  Make clear early when the criminal killed. Show the threat's presence, never the violence.
- Audience EU + US (TikTok mostly DACH): the first 3 s must read without English.
- Show the threat's presence, never the violence; cartoon impacts only.
- Other channels give lessons, never copies; a story another channel did is fine when it is famous on its own.

## 2. Story (locked shot by shot before any build)

- One cause-and-effect chain "X, so Y, so Z" to the last frame; every cause shown on screen first.
- Curiosity chain: every answer opens a bigger question; a new hope or twist about every 10 s; say what is unknown.
- Every line in the first 8 s raises the threat; the victim known by 20 s; a second hook at 10-20 s.
- Name, place and date only as captions over the threat, never as a backstory stop before 10 s.
- Each beat one action a child could name; every strange thing pays off or goes; say the motive aloud. One moment
  worth sending; at the climax the threat reaches the hero; something hidden early returns in the last shot; after
  the turn a live danger sign in every shot. A title line a stranger can picture. A fast end on the payoff.
- Calm before the storm: 2-3 calm beats (1.5-3 s) before big hits; every calm beat builds tension.
- Image ladder: 8-10 signature images; the strongest 2-3 in the first 10 s, one before every point viewers could
  get bored.
- Facts land at ~70-80 % as causes inside the story; the ending stays inside the case, a bit unexpected; no epilogue,
  no "so tonight".
- Before the lock: a fresh reviewer (not the writer) does the swipe-risk pass (`docs/templates/SWIPE-REVIEW.md`):
  no hold over 2.5 s, never two calm beats in a row. Jonny locks the story. A logic fix after the lock goes to him
  as a question with a default.

## 3. Opening (first 10 s)

- Frame 0: one strong, slightly weird, scary image, readable by 1 s, subject at least 1/4 of the frame height
  (480-520 px), moving from 0.3-0.8 s (travels 150 px+ in 1.8 s), never frozen.
- By ~3 s the words name what the picture shows plus a hidden fact or a command; the hook works cold.
- No place, date or backstory before 10 s unless it plays over the threat (`node tools/svg2d/hookcheck.mjs` on the
  script).
- Command on a power word (Never, Not, Don't), no number in the first line, command before any question; no
  opening line explains the rule: show it working.
- A new framing at least every 2.5 s with real action. No lettering of ours burned in; no banner, no title card.

## 4. The look (locked; never mixed with folklore)

The first look we found: the dancing plague test and Hinterkaifeck (29 Nov). References (project files):
`videos/old-cartoon/tests/oldcel-dancing-test-v4.mp4` (+ sheet), `videos/old-cartoon/hinterkaifeck/design/design-sheet-v3.jpg`,
`videos/old-cartoon/hinterkaifeck/hinterkaifeck-final.mp4`.

- People: old hand-inked cel caricatures: big round heads, pink-flushed skin, big noses, heavy-lidded eyes, deep
  brows, wrinkles and moustaches on adults, small sturdy bodies in coats, heavy even dark ink, one cel shade away from
  the light. Young people stay round and likeable in the same language.
- Sets: solid lit 3D places (pinhole-3D rooms and outdoor worlds: plank walls, beams, trees as trunks, water planes),
  sun-direction cel tones, cast shadows, haze and depth.
- The camera travels through the set while the narrator talks (crane, fly-through, push, orbit); a locked flat frame
  is the exception.
- Warm light pools against the dark (one pool ~250 px, 2:1); night is blue-brown, not black: mean luminance 22 %+
  (25-40 % in the first 8 s), near-black at most 30 %; light follows its cause. The old-film finish (grain, gate
  weave, vignette) on every frame (`tools/svg2d/oldcel-finish.mjs`); judge every still WITH the finish on.
- Love in every frame: texture and at least 3 story props per set placed one by one; no empty field. Hand-made, not
  AI-looking: seeded wobble, no glossy gradients, perfect symmetry or generic glow; no foreground grass layer; the
  whole frame sharp; animals real.
- Built from the crime look code (`tools/svg2d/lib/oldcel.mjs`, `crime-hk.mjs`, `crime-hk-rooms.mjs`, the dancing
  test scene) and the character kit with `look: "oldcel"` skins; never from folklore code (brush patches, MOODS
  tints, `legend.mjs` people). A sheet that mixes the two looks is a FIX.
- Sol paints only the main figure (the criminal or the central threat, one sheet) and the 3-5 strongest images,
  each with a build prompt in svg2d terms; every Sol prompt carries the style-ref sheet `style-ref-hk.png` (else Sol
  paints realistic). No Sol plates per shot, no tracing. Sol art never looks imported and never stands still.
- Look freeze: designed once before the board; after that only fixes of real breakage. A new look idea waits for the
  next video unless Jonny asks (the card then shows the extra $ and hours).

## 5. People, sets, limbs

- Every person is a kit figure with an oldcel skin; moves come from the kit, so arms, hands, hips, legs and feet are
  built once and fixed once in the kit (with a selftest or sheet guard), never patched in a board. Simple hands (one
  silhouette, clear thumb, 3-4 short lobes), heads on necks.
- Danger is real and close to a person; shown in more shots, as a sign or a shadow when it can't be shown directly.
- Sizes on the phone (frame / 3): under 150 px is a blob, a line under 6 px is gone. Acting face 30 %+ of the width,
  acting hand 150 px, hero prop 220 px, key detail 70 px, lines 6-9 px; dead area at most 20 %, 60 px edge margin;
  nothing brighter than the subject.
- Characters act in every shot (head, breath, hands, cloth, blinks, weight); a body move between poses comes from a
  move already proven on the motion sheet.
- Reuse sets, props, side people and light from earlier crime videos when they fit the case; the main figure and
  what the case needs new are designed new (Fable designs people, Opus sets and light).

## 6. Sound, voice, captions

- Music from 0.0, a recorded-sounding orchestra in the case's country and era; never synth or hum; under the voice
  (~0.45), turning at the turn. Library first (`tools/sound/find.mjs`).
- Realistic sounds only; ambience ~0.06 under a voice; -14 LUFS, peak at or below -1 dBTP.
- Narrator on nearly every scene, read 15 % faster, clean; never two voices at once; never cut a voice except in
  measured silence. Claude can't hear: Jonny judges sound at the `qa/risky.mjs` times.
- A music cue per shot (build, hold, silence, sting, release); first warm chord on the payoff; one score per film,
  levelled once; lines 6 dB+ over the rest in the phone band. One tone per character.
- Captions: upper third (y ~200-640), never over a face, word by word in the fixed layout of a 2-4 word phrase,
  timed from the FINAL voice files. No call to action, no cast names on screen, no freeze, no reaction symbols.

## 7. How it is built

- Once plan step 2 lands (until then: the look code named in section 4), every video is built on the crime base (plan step 2): the look module, kit bodies with the shared limbs, the
  set bank, the light timeline and the cut-state table. A video builds only its main figure (from Sol's design),
  the 1-3 sets the bank doesn't have, and its board. A base fix goes into the base with a guard, never into one board.
- 4 threads: T1 story + look lock, T2 design, T3 board + draft by part, T4 delivery (`docs/rules/cards/`). Effort:
  T1 and T2 (and their agents) high; T3 board, renders and T4 delivery (and their builders and clerk) medium.
- The draft is the final; posted at 1.08x; full renders on the board-render farm; `oldcel-finish.mjs --kit` on the
  render.
- Every shot a picture worth looking at with a real set behind; no shot over ~1.8 s in the first half unless
  something moves; the peak gets body motion + line + camera shake. Cuts: write what carries over (hands, props,
  doors, light); a new shot starts from the last pose; one rig with moving keys, never a cross-dissolve; prop changes
  on `cut(t)` or earlier. A prop still bad after one fix round is cut.
- Quality comes from code, not from reading: kit moves, the contact helpers (`gripTarget`, `heldProp`, `restOn`,
  `plantFeet`; never placed by eye), the light timeline, the cut-state table. The checks that block a render:
  precheck, armcheck, handcheck, contactcheck, cutcheck; legcheck and the limb gate join them when the base (plan
  step 2) lands. A warning is
  fixed or marked "intended: <why>". Preflight-clean is not glitch-free: never a silent known glitch.
- Fable checks the combined design sheets once, side by side with the Hinterkaifeck v3 sheet; "below Hinterkaifeck"
  is a FIX.
- A builder's FIXED is a claim: each fix names its strip frame. A glitch Jonny reports is described back (time,
  what, why), fixed, and shown in a before/after strip.

## 8. Delivery

- Final at 1.08x, one subtitled version, the same file to TikTok and Reels; YouTube Shorts only for a
  video with a good TikTok retention graph. Cover painted in Codex on Jonny's
  PC from a prompt + 2-3 clean frames, lettered here (title only, bone style), plus a clean copy.
- Post pack (`docs/rules/posting.md`): title, caption, tags `#truecrime #animation` + one case tag, poll, playlist
  "Weird crimes", slot, the 0 s AI label.
- Ledger row with real numbers. No fix PR and no new rule per video. Claude posts nothing.

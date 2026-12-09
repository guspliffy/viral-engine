# Building paper: folklore channel (v1, 4 Dec 2026)

The one paper a folklore video is built from, with the run card of its thread (`docs/rules/cards/README.md`). It
replaces every older rule line for folklore (the old texts are in `docs/archive/`, never read for a video).

**How it changes:** only at the review after every 3 folklore videos (`docs/rules/workflow.md` "The review"), with
Jonny's OK and a new version number (v2, v3). Nothing is added between reviews; a video finishes on the version it
started with. A finding that would also help crime (limbs, props, cuts, light, cost) goes on the shared list
`/mnt/project-files/rules-draft/SHARED-FINDINGS.md` for the crime review; a look never crosses channels.

## 1. What we make

- One folklore legend as a short scary story, 90-120 s posted at 1.08x, one subtitled version; only if every beat
  is interesting, never padding. A retention drop is a story problem: never propose "shorter" as the fix.
- Audience EU + US (TikTok mostly DACH): the first 3 s must read without English.
- Show the threat's presence, never the violence; cartoon impacts only.
- Other channels give lessons, never copies; a story another channel did is fine when it is famous on its own.
- What works best (data 2 Dec): a person at home at night, the danger already inside (bed, door, stairs, mirror,
  a foot out of bed). Far, outdoor and object tales do worse.
- Ideas: everyday moments people feel watched + their legend; friendly today, creepy back then.
- Respect living beliefs: no mocking, no human "witch" as the villain; a creature never reads as a caricature of people.
- Every choice step (topic, hook, anchor, ending, cover) shows Jonny 3-4 options, one starred.

## 2. Story (locked shot by shot before any build)

- Spine: a scene, the legend's name and its rule told by the story by ~6 s (a command, warning or consequence, never
  "there is one rule"), then stakes, then the twist hidden and teased, then an ending that pays off the rule.
- Curiosity chain: every answer opens a bigger question; a new hope or twist about every 10 s.
- One cause-and-effect chain "X, so Y, so Z" to the last frame; every cause shown on screen first; the hero acts.
- Never leave the danger for backstory (one line at most); the threat or its sign in every shot until 10 s.
- Each beat one action a child could name; every strange thing pays off or goes; say the motive aloud. One moment
  worth sending; at the climax the threat reaches the hero; something hidden early returns in the last shot; after
  the turn a live danger sign in every shot. A title line a stranger can picture. A fast end on the payoff.
- Calm before the storm: 2-3 calm beats (1.5-3 s) before big hits; every calm beat builds tension.
- Image ladder: 8-10 signature images (hooking or touching); the strongest 2-3 in the first 10 s, one just before
  every point viewers could get bored.
- Ending: inside the same story, a bit unexpected; no turn to another time or place, no "you" moment, no epilogue.
- Before the lock: a fresh reviewer (not the writer) does the swipe-risk pass (`docs/templates/SWIPE-REVIEW.md`):
  no hold over 2.5 s, never two calm beats in a row, every calm beat builds tension. Jonny locks the story. A logic
  fix after the lock goes to him as a question with a default.

## 3. Opening (first 10 s)

- Frame 0: one strong, slightly weird image, readable by 1 s, subject at least 1/4 of the frame height (480-520 px),
  moving from 0.3-0.8 s (travels 150 px+ in 1.8 s), never frozen.
- Open on the threat and its name; by ~3 s the words name what the picture shows plus a command (Never, Don't).
- The hook works cold: common knowledge, ideally aimed at "you"; nothing between the hook and the threat.
- No place, date or backstory before 10 s unless it plays over the threat (`node tools/svg2d/hookcheck.mjs` on the
  script).
- Command on a power word (Never, Not, Don't), no number in the first line, command before any question; no
  opening line explains the rule: show it working.
- A new framing at least every 2.5 s with real action. No lettering of ours burned in; no banner, no title card.

## 4. The look (locked; never mixed with crime)

The La Lechuza / Night Marchers / Erlking look (Jonny 3 Dec: "painterly ... designed by a human ... love to the
detail"). Reference sheets (project files): `videos/folklore-legend/ep02/ep02-lechuza-final-sheet.jpg`,
`videos/folklore-legend/night-marchers/final/night-marchers-final-sheet.jpg`, the Erlking final.

- Painterly by hand: 2-3 hand-cut tone patches inside every shape, seeded paper or brush grain, line weight that
  swells and thins, edges that wobble; never a flat vector block, straight tube or perfect circle; no glossy
  gradients, perfect symmetry or generic glow.
- Colour by the beat: one MOODS table (relief / calm / threat values), `mood(threat)` along the tension curve,
  `grade()` and vignette over the whole picture. Warm relief drains to cold threat.
- Painted light: nested hand-cut shapes in screen blend (`lightBlobs`), warm windows and lamp pools, a big moon with
  halo. Night: mean luminance 22 %+ (25-40 % in the first 8 s), near-black at most 30 %; a dark threat on a pale
  patch with a 3-4 px rim; light follows its cause.
- Love in every frame: hand-placed pattern and story detail, at least 3 story props per set, every mark seeded; no
  frame is an empty dark field; no foreground grass layer; the whole frame sharp; animals real.
- Close and medium shots carry the film; a wide only to place the threat.
- Built from the folklore look code (`tools/svg2d/lib/legend.mjs`, `legend-mexico.mjs`, `legend-hawaii.mjs`, the
  Erlking lib), never from crime code (`oldcel`, kit skins, inks). A sheet that mixes the two looks is a FIX.
- Sol paints only the main scary creature (one sheet) and the 3-5 strongest images, each with a build prompt in
  svg2d terms; every Sol prompt carries the style-ref sheet `style-ref-lechuza-nm.png` (else Sol paints realistic).
  No Sol plates per shot, no tracing. Sol art never looks imported and never stands still.
- Look freeze: designed once before the board; after that only fixes of real breakage. A new look idea waits for the
  next video unless Jonny asks (the card then shows the extra $ and hours).

## 5. People, creatures, limbs

- People: the legend.mjs way (`limb`, `headPath`, `eye`), simple mitten hands (one silhouette, clear thumb, 3-4 short
  lobes, no knuckles or nails), heads on necks, real feet; face shading, hair strands, cloth folds.
- Limbs from the shared folklore limb module (plan step 2; until it lands, `legend.mjs` `limb`) only: knees never bend backwards, elbows below the shoulder when the hand
  is low, feet planted with a real foot shape, hips as wide as the waist. No video writes its own arm or leg code.
- The monster is real danger: in shadow, or from Sol's design; never code-only, never cute. Creature detail at the
  Lechuza owl's level (feather by feather, scale by scale), big in frame.
- Sizes on the phone (frame / 3): under 150 px is a blob, a line under 6 px is gone. Acting face 30 %+ of the width,
  acting hand 150 px, hero prop 220 px, key detail 70 px, lines 6-9 px; dead area at most 20 %, 60 px edge margin;
  nothing brighter than the subject. Adult head : height 1 : 6.4, child 1 : 5.
- Characters act in every shot (head, breath, hands, cloth, blinks, weight); a body move between poses comes from a
  move already proven on the character's motion sheet.
- Reuse sets, props, side people and light from earlier folklore videos when they fit the story; the creature and
  what the story needs new are designed new (Fable designs people and creatures, Opus sets and light).

## 6. Sound, voice, captions

- Music from 0.0, a recorded-sounding orchestra that fits the legend's country and the mood; never synth or hum.
  Under the voice (~0.45), turning at the turn, first warm chord on the payoff. Library first (`tools/sound/find.mjs`).
- Realistic sounds only; ambience ~0.06 under a voice; -14 LUFS, peak at or below -1 dBTP.
- Narrator on nearly every scene, voices read 15 % faster, clean (denoised); never two voices at once; never cut a
  voice except in measured silence. Claude can't hear: Jonny judges sound at the `qa/risky.mjs` times.
- A music cue per shot (build, hold, silence, sting, release); first warm chord on the payoff; one score per film,
  levelled once; lines 6 dB+ over the rest in the phone band. One tone per character.
- Captions: upper third (y ~200-640), never over a face, word by word in the fixed layout of a 2-4 word phrase,
  timed from the FINAL voice files. No call to action, no cast names on screen, no freeze, no reaction symbols.

## 7. How it is built

- Once plan step 2 lands (until then: the look code named in section 4), every video is built on the folklore base (plan step 2): the look module, base bodies with the shared limbs, the
  set bank, the light timeline and the cut-state table. A video builds only its main creature (from Sol's design),
  the 1-3 sets the bank doesn't have, and its board. A base fix goes into the base with a guard, never into one board.
- 4 threads: T1 story + look lock, T2 design, T3 board + draft by part, T4 delivery (`docs/rules/cards/`). Effort:
  T1 and T2 (and their agents) high; T3 board, renders and T4 delivery (and their builders and clerk) medium.
- The draft is the final; posted at 1.08x; full renders on the board-render farm.
- Every shot a picture worth looking at with a real set behind; push or drift on every shot; no shot over ~1.8 s in
  the first half unless something moves; the peak gets body motion + line + camera shake. Cuts: write what carries
  over (hands, props, doors, light); a new shot starts from the last pose; one rig with moving keys, never a
  cross-dissolve; prop changes on `cut(t)` or earlier. A prop still bad after one fix round is cut.
- Quality comes from code, not from reading: the limb module, the contact helpers (`gripTarget`, `heldProp`,
  `restOn`, `plantFeet`; never placed by eye), the light timeline, the cut-state table. The checks that block a
  render: precheck, armcheck, handcheck, contactcheck, cutcheck; legcheck and the limb gate join them when the base (plan
  step 2) lands. A
  warning is fixed or marked "intended: <why>". Preflight-clean is not glitch-free: never a silent known glitch.
- Fable checks the combined design sheets once, side by side with the reference sheets; "below Lechuza" is a FIX.
- A builder's FIXED is a claim: each fix names its strip frame. A glitch Jonny reports is described back (time,
  what, why), fixed, and shown in a before/after strip.

## 8. Delivery

- Final at 1.08x, one subtitled version, the same file to TikTok and Reels; YouTube Shorts only for a
  video with a good TikTok retention graph. Cover painted in Codex on Jonny's
  PC from a prompt + 2-3 clean frames, lettered here (title only, bone style), plus a clean copy.
- Post pack (`docs/rules/posting.md`): title, caption, tags `#folklore #animation` + one legend tag (never
  `#funnyanimation`), poll, playlist, slot, the 0 s AI label.
- Ledger row with real numbers. No fix PR and no new rule per video. Claude posts nothing.
